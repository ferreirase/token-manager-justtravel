import { Injectable } from '@nestjs/common';
import { Token, TokenHistoryEntry, TokenState } from '@prisma/client';
import { PrismaService } from '../common/services/prisma.service';

@Injectable()
export class TokensRepository {
  constructor(public readonly prisma: PrismaService) {}

  async runInTransaction<T>(fn: (tx: any) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(fn);
  }

  async createToken(data: { tokenId?: string; state: TokenState }): Promise<Token> {
    return this.prisma.token.create({
      data: {
        tokenId: data.tokenId,
        state: data.state,
      },
    });
  }

  async findAvailableToken(): Promise<Token | null> {
    return this.prisma.token.findFirst({
      where: {
        state: TokenState.AVAILABLE,
      },
    });
  }

  async findOldestActiveToken(): Promise<Token | null> {
    return this.prisma.token.findFirst({
      where: {
        state: TokenState.ACTIVE,
      },
      orderBy: {
        claimedAt: 'asc',
      },
    });
  }

  async findTokenById(tokenId: string): Promise<Token | null> {
    return this.prisma.token.findUnique({
      where: {
        tokenId,
      },
    });
  }

  async findTokensByStatus(status?: TokenState): Promise<Token[]> {
    return this.prisma.token.findMany({
      where: {
        state: status ? status : undefined,
      },
      orderBy: {
        tokenId: 'asc',
      },
    });
  }

  async updateToken(
    tokenId: string,
    data: {
      state?: TokenState;
      currentUserId?: string;
      claimedAt?: Date;
      expiresAt?: Date;
    },
  ): Promise<Token> {
    return this.prisma.token.update({
      where: {
        tokenId,
      },
      data,
    });
  }

  async findExpiredTokens(): Promise<Token[]> {
    return this.prisma.token.findMany({
      where: {
        state: TokenState.ACTIVE,
        expiresAt: {
          lt: new Date(),
        },
      },
    });
  }

  async createTokenHistoryEntry(
    data: {
      tokenId: string;
      userId: string;
      activationTimestamp: Date;
      releaseTimestamp?: Date;
    },
  ): Promise<TokenHistoryEntry> {
    return this.prisma.tokenHistoryEntry.create({
      data,
    });
  }

  async updateTokenHistoryEntry(
    historyId: string,
    data: {
      releaseTimestamp: Date;
    },
  ): Promise<TokenHistoryEntry> {
    return this.prisma.tokenHistoryEntry.update({
      where: {
        historyId,
      },
      data,
    });
  }

  async getTokenHistory(tokenId: string): Promise<TokenHistoryEntry[]> {
    return this.prisma.tokenHistoryEntry.findMany({
      where: {
        tokenId,
      },
      orderBy: {
        activationTimestamp: 'desc',
      },
    });
  }

  async clearAllActiveTokens(): Promise<number> {
    const result = await this.prisma.token.updateMany({
      where: {
        state: TokenState.ACTIVE,
      },
      data: {
        state: TokenState.AVAILABLE,
        currentUserId: null,
        claimedAt: null,
        expiresAt: null,
      },
    });

    return result.count;
  }
}