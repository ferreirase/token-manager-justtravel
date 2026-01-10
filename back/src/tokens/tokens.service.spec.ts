import { Test, TestingModule } from '@nestjs/testing';
import { TokensService } from './tokens.service';
import { TokensRepository } from './tokens.repository';
import { PrismaService } from '../common/services/prisma.service';
import { Token, TokenState } from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

describe('TokensService', () => {
  let service: TokensService;
  let repository: TokensRepository;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TokensService,
        TokensRepository,
        {
          provide: PrismaService,
          useValue: {
            token: {
              findFirst: jest.fn(),
              update: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
            },
            tokenHistoryEntry: {
              create: jest.fn(),
              findMany: jest.fn(),
            },
            $transaction: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TokensService>(TokensService);
    repository = module.get<TokensRepository>(TokensRepository);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('claimToken', () => {
    it('should successfully claim an available token', async () => {
      const userId = uuidv4();
      const mockToken: Partial<Token> = {
        tokenId: uuidv4(),
        state: TokenState.AVAILABLE,
      };

      jest.spyOn(repository, 'findAvailableToken').mockResolvedValue(mockToken as Token);
      jest.spyOn(repository, 'updateToken').mockResolvedValue({
        ...mockToken,
        state: TokenState.ACTIVE,
        currentUserId: userId,
        claimedAt: new Date(),
        expiresAt: new Date(Date.now() + 2 * 60 * 1000), // 2 minutes from now
      } as Token);
      jest.spyOn(repository, 'createTokenHistoryEntry').mockResolvedValue({
        historyId: uuidv4(),
        tokenId: mockToken.tokenId,
        userId,
        activationTimestamp: new Date(),
      } as any);

      const result = await service.claimToken(userId);

      expect(result).toBeDefined();
      expect(result.state).toBe(TokenState.ACTIVE);
      expect(result.currentUserId).toBe(userId);
    });

    it('should release the oldest active token when pool is full', async () => {
      const userId = uuidv4();
      const mockOldestToken: Partial<Token> = {
        tokenId: uuidv4(),
        state: TokenState.ACTIVE,
        currentUserId: uuidv4(),
        claimedAt: new Date(Date.now() - 10000), // claimed 10 seconds ago
      };
      const mockNewToken: Partial<Token> = {
        tokenId: uuidv4(),
        state: TokenState.AVAILABLE,
      };

      jest.spyOn(repository, 'findAvailableToken').mockResolvedValue(null);
      jest.spyOn(repository, 'findOldestActiveToken').mockResolvedValue(mockOldestToken as Token);
      jest.spyOn(repository, 'updateToken')
        .mockResolvedValueOnce({ // First call: update oldest token to AVAILABLE
          ...mockOldestToken,
          state: TokenState.AVAILABLE,
          currentUserId: null,
          claimedAt: null,
          expiresAt: null,
        } as Token)
        .mockResolvedValueOnce({ // Second call: update new token to ACTIVE
          ...mockNewToken,
          state: TokenState.ACTIVE,
          currentUserId: userId,
          claimedAt: new Date(),
          expiresAt: new Date(Date.now() + 2 * 60 * 1000),
        } as Token);
      jest.spyOn(repository, 'createTokenHistoryEntry').mockResolvedValue({
        historyId: uuidv4(),
        tokenId: mockNewToken.tokenId,
        userId,
        activationTimestamp: new Date(),
      } as any);

      const result = await service.claimToken(userId);

      expect(result).toBeDefined();
      expect(result.state).toBe(TokenState.ACTIVE);
      expect(result.currentUserId).toBe(userId);
    });

    it('should throw BadRequestException for invalid userId', async () => {
      const invalidUserId = 'invalid-uuid';

      await expect(service.claimToken(invalidUserId)).rejects.toThrow(BadRequestException);
    });

    it('should handle concurrent claims simulation', async () => {
      // This test would simulate multiple concurrent claims
      // In a real test, we would use more sophisticated mocking to test race conditions
      const userId1 = uuidv4();
      const userId2 = uuidv4();
      const mockToken: Partial<Token> = {
        tokenId: uuidv4(),
        state: TokenState.AVAILABLE,
      };

      jest.spyOn(repository, 'findAvailableToken')
        .mockResolvedValueOnce(mockToken as Token) // First call returns available token
        .mockResolvedValueOnce(null); // Second call returns no available tokens
      jest.spyOn(repository, 'updateToken').mockResolvedValue({
        ...mockToken,
        state: TokenState.ACTIVE,
        currentUserId: userId1,
        claimedAt: new Date(),
        expiresAt: new Date(Date.now() + 2 * 60 * 1000),
      } as Token);
      jest.spyOn(repository, 'createTokenHistoryEntry').mockResolvedValue({
        historyId: uuidv4(),
        tokenId: mockToken.tokenId,
        userId: userId1,
        activationTimestamp: new Date(),
      } as any);

      // First claim should succeed
      const result1 = await service.claimToken(userId1);
      expect(result1).toBeDefined();

      // Second claim should handle the scenario where no tokens are available
      // (This depends on the exact implementation of the business logic)
    });
  });

  describe('listTokens', () => {
    it('should return all tokens when no status filter is provided', async () => {
      const mockTokens: Token[] = [
        {
          tokenId: uuidv4(),
          state: TokenState.AVAILABLE,
          currentUserId: null,
          claimedAt: null,
          expiresAt: null,
        },
        {
          tokenId: uuidv4(),
          state: TokenState.ACTIVE,
          currentUserId: uuidv4(),
          claimedAt: new Date(),
          expiresAt: new Date(),
        },
      ];

      jest.spyOn(repository, 'findTokensByStatus').mockResolvedValue(mockTokens);

      const result = await service.listTokens();

      expect(result).toEqual(mockTokens);
      expect(repository.findTokensByStatus).toHaveBeenCalledWith(undefined);
    });

    it('should return tokens filtered by status', async () => {
      const mockActiveTokens: Token[] = [
        {
          tokenId: uuidv4(),
          state: TokenState.ACTIVE,
          currentUserId: uuidv4(),
          claimedAt: new Date(),
          expiresAt: new Date(),
        },
      ];

      jest.spyOn(repository, 'findTokensByStatus').mockResolvedValue(mockActiveTokens);

      const result = await service.listTokens(TokenState.ACTIVE);

      expect(result).toEqual(mockActiveTokens);
      expect(repository.findTokensByStatus).toHaveBeenCalledWith(TokenState.ACTIVE);
    });
  });

  describe('getTokenDetail', () => {
    it('should return token details for an existing token', async () => {
      const tokenId = uuidv4();
      const mockToken: Token = {
        tokenId,
        state: TokenState.AVAILABLE,
        currentUserId: null,
        claimedAt: null,
        expiresAt: null,
      };

      jest.spyOn(repository, 'findTokenById').mockResolvedValue(mockToken);

      const result = await service.getTokenDetail(tokenId);

      expect(result).toEqual(mockToken);
      expect(repository.findTokenById).toHaveBeenCalledWith(tokenId);
    });

    it('should return null for a non-existent token', async () => {
      const tokenId = uuidv4();

      jest.spyOn(repository, 'findTokenById').mockResolvedValue(null);

      const result = await service.getTokenDetail(tokenId);

      expect(result).toBeNull();
      expect(repository.findTokenById).toHaveBeenCalledWith(tokenId);
    });
  });

  describe('getTokenHistory', () => {
    it('should return token history for an existing token', async () => {
      const tokenId = uuidv4();
      const mockHistory = [
        {
          historyId: uuidv4(),
          tokenId,
          userId: uuidv4(),
          activationTimestamp: new Date(),
          releaseTimestamp: new Date(),
        },
      ];

      jest.spyOn(repository, 'getTokenHistory').mockResolvedValue(mockHistory);

      const result = await service.getTokenHistory(tokenId);

      expect(result).toEqual(mockHistory);
      expect(repository.getTokenHistory).toHaveBeenCalledWith(tokenId);
    });

    it('should return empty array for a token with no history', async () => {
      const tokenId = uuidv4();
      const mockHistory = [];

      jest.spyOn(repository, 'getTokenHistory').mockResolvedValue(mockHistory);

      const result = await service.getTokenHistory(tokenId);

      expect(result).toEqual(mockHistory);
      expect(repository.getTokenHistory).toHaveBeenCalledWith(tokenId);
    });
  });

  describe('background expiration logic', () => {
    it('should find expired tokens', async () => {
      const expiredTokens: Token[] = [
        {
          tokenId: uuidv4(),
          state: TokenState.ACTIVE,
          currentUserId: uuidv4(),
          claimedAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
          expiresAt: new Date(Date.now() - 1 * 60 * 1000), // Expired 1 minute ago
        },
      ];

      jest.spyOn(repository, 'findExpiredTokens').mockResolvedValue(expiredTokens);

      const result = await service['findExpiredTokens'](); // Access private method for testing

      expect(result).toEqual(expiredTokens);
      expect(repository.findExpiredTokens).toHaveBeenCalled();
    });

    // Note: Testing the cron job itself would require more complex mocking
    // of the @Cron decorator and NestJS scheduler, which is outside the scope
    // of unit tests. Instead, we test the underlying logic that the cron job uses.
  });

  describe('clearActiveTokens', () => {
    it('should clear all active tokens', async () => {
      const count = 5; // Number of tokens that were cleared

      jest.spyOn(repository, 'clearAllActiveTokens').mockResolvedValue(count);

      const result = await service.clearActiveTokens();

      expect(result).toBe(count);
      expect(repository.clearAllActiveTokens).toHaveBeenCalled();
    });

    it('should return 0 when no active tokens exist', async () => {
      const count = 0; // Number of tokens that were cleared

      jest.spyOn(repository, 'clearAllActiveTokens').mockResolvedValue(count);

      const result = await service.clearActiveTokens();

      expect(result).toBe(count);
      expect(repository.clearAllActiveTokens).toHaveBeenCalled();
    });
  });
});