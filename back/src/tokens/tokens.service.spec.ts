import { Test, TestingModule } from '@nestjs/testing';
import { TokensService } from './tokens.service';
import { TokensRepository } from './tokens.repository';
import { PrismaService } from '../common/prisma.service';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { TokenStatus } from '@prisma/client';

describe('TokensService', () => {
  let service: TokensService;
  let repository: any;
  let prisma: any;

  const mockTx = {
    $queryRaw: jest.fn(),
    token: {
      update: jest.fn(),
      updateMany: jest.fn(),
      findMany: jest.fn(),
    },
    tokenUsage: {
      updateMany: jest.fn(),
      create: jest.fn(),
    },
  };

  const mockPrismaService = {
    $transaction: jest.fn().mockImplementation((cb) => cb(mockTx)),
  };

  const mockTokensRepository = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    count: jest.fn(),
    findHistory: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TokensService,
        { provide: TokensRepository, useValue: mockTokensRepository },
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<TokensService>(TokensService);
    repository = module.get<TokensRepository>(TokensRepository);
    prisma = module.get<PrismaService>(PrismaService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return tokens and metadata', async () => {
      mockTokensRepository.findAll.mockResolvedValue([
        { id: '1', status: 'AVAILABLE', createdAt: new Date() },
      ]);
      mockTokensRepository.count
        .mockResolvedValueOnce(100) // total
        .mockResolvedValueOnce(50) // available
        .mockResolvedValueOnce(50); // active

      const result = await service.findAll();

      expect(result.meta.total).toBe(100);
      expect(result.data.length).toBe(1);
      expect(mockTokensRepository.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a token if found', async () => {
      const mockToken = { id: '1', status: 'AVAILABLE', createdAt: new Date() };
      mockTokensRepository.findOne.mockResolvedValue(mockToken);

      const result = await service.findOne('1');
      expect(result.tokenId).toBe('1');
    });

    it('should throw NotFoundException if not found', async () => {
      mockTokensRepository.findOne.mockResolvedValue(null);
      await expect(service.findOne('999')).rejects.toThrow(NotFoundException);
    });
  });

  describe('claimToken', () => {
    it('should claim an available token', async () => {
      // Mock finding one available token
      mockTx.$queryRaw.mockResolvedValueOnce([{ id: 'token-1' }]); // availableTokens

      // Mock update to ACTIVE
      mockTx.token.update.mockResolvedValue({
        id: 'token-1',
        status: TokenStatus.ACTIVE,
        createdAt: new Date(),
      });

      // Mock create usage
      mockTx.tokenUsage.create.mockResolvedValue({
        userId: 'user-1',
        activatedAt: new Date(),
      });

      const result = await service.claimToken('user-1');

      expect(result.status).toBe(TokenStatus.ACTIVE);
      expect(mockTx.token.update).toHaveBeenCalledWith({
        where: { id: 'token-1' },
        data: { status: TokenStatus.ACTIVE },
      });
    });

    it('should recycle oldest active token if no available tokens', async () => {
      // Mock finding available -> empty
      mockTx.$queryRaw.mockResolvedValueOnce([]);

      // Mock finding oldest active -> found
      mockTx.$queryRaw.mockResolvedValueOnce([{ id: 'old-token' }]);

      // Mock release update
      mockTx.token.update.mockResolvedValueOnce({
        id: 'old-token',
        status: TokenStatus.AVAILABLE,
      });
      mockTx.tokenUsage.updateMany.mockResolvedValueOnce({ count: 1 });

      // Mock allocate update
      mockTx.token.update.mockResolvedValueOnce({
        id: 'old-token',
        status: TokenStatus.ACTIVE,
        createdAt: new Date(),
      });
      mockTx.tokenUsage.create.mockResolvedValue({
        userId: 'user-1',
        activatedAt: new Date(),
      });

      const result = await service.claimToken('user-1');

      expect(result.tokenId).toBe('old-token');
      // Should release first
      expect(mockTx.token.update).toHaveBeenNthCalledWith(1, {
        where: { id: 'old-token' },
        data: { status: TokenStatus.AVAILABLE },
      });
    });
    it('should throw ConflictException if no tokens available and recycling fails', async () => {
      // Mock finding available -> empty
      mockTx.$queryRaw.mockResolvedValueOnce([]);
      // Mock finding oldest active -> empty
      mockTx.$queryRaw.mockResolvedValueOnce([]);

      await expect(service.claimToken('user-1')).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('getTokenHistory', () => {
    it('should return history with duration', async () => {
      const mockData = {
        total: 1,
        data: [
          {
            userId: 'u1',
            activatedAt: new Date('2023-01-01T10:00:00Z'),
            releasedAt: new Date('2023-01-01T10:02:00Z'), // 120s diff
          },
        ],
      };
      mockTokensRepository.findHistory.mockResolvedValue(mockData);

      const result = await service.getTokenHistory('t1', 10, 0);
      expect(result.data[0].durationSeconds).toBe(120);
    });

    it('should throw NotFoundException if repository returns null', async () => {
      mockTokensRepository.findHistory.mockResolvedValue(null);
      await expect(service.getTokenHistory('bad-id', 10, 0)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('clearAllActiveTokens', () => {
    it('should clear tokens and return count', async () => {
      // Mock find active tokens
      mockTx.token.findMany.mockResolvedValue([{ id: 't1' }, { id: 't2' }]);

      // Mock update tokens
      mockTx.token.updateMany.mockResolvedValue({ count: 2 });

      const result = await service.clearAllActiveTokens();
      expect(result.count).toBe(2);
      expect(mockTx.token.updateMany).toHaveBeenCalled();
      expect(mockTx.tokenUsage.updateMany).toHaveBeenCalled();
    });

    it('should return 0 if no active tokens', async () => {
      mockTx.token.findMany.mockResolvedValue([]);

      const result = await service.clearAllActiveTokens();
      expect(result.count).toBe(0);
      expect(mockTx.token.updateMany).not.toHaveBeenCalled();
    });
  });
});
