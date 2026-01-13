import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { TokensRepository } from './tokens.repository';
import { TokenStatus } from '@prisma/client';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class TokensService {
  constructor(
    private readonly tokensRepository: TokensRepository,
    private readonly prisma: PrismaService,
  ) {}

  async claimToken(userId: string) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Try to find an AVAILABLE token with LOCK
      const availableTokens = await tx.$queryRaw<any[]>`
        SELECT id FROM tokens 
        WHERE status = 'AVAILABLE'::"TokenStatus" 
        LIMIT 1 
        FOR UPDATE
      `;

      let tokenToAllocateId: string;

      if (availableTokens.length > 0) {
        tokenToAllocateId = availableTokens[0].id;
      } else {
        // 2. Overflow: Find oldest ACTIVE token with LOCK
        // We join to ensure we lock the token row
        const oldestTokens = await tx.$queryRaw<any[]>`
          SELECT t.id 
          FROM tokens t
          JOIN token_usage tu ON t.id = tu."tokenId"
          WHERE t.status = 'ACTIVE'::"TokenStatus" 
            AND tu."releasedAt" IS NULL
          ORDER BY tu."activatedAt" ASC 
          LIMIT 1 
          FOR UPDATE
        `;

        if (oldestTokens.length === 0) {
          // Should strictly not happen if 100 tokens exist and none are AVAILABLE,
          // then ALL 100 must be ACTIVE.
          // Unless database is corrupted or empty.
          throw new ConflictException(
            'No tokens available and no active tokens to recycle.',
          );
        }

        const oldestTokenId = oldestTokens[0].id;

        // Release the oldest token
        await tx.token.update({
          where: { id: oldestTokenId },
          data: { status: TokenStatus.AVAILABLE },
        });

        await tx.tokenUsage.updateMany({
          where: { tokenId: oldestTokenId, releasedAt: null },
          data: { releasedAt: new Date() },
        });

        tokenToAllocateId = oldestTokenId;
      }

      // 3. Allocate the token
      const updatedToken = await tx.token.update({
        where: { id: tokenToAllocateId },
        data: { status: TokenStatus.ACTIVE },
      });

      const usage = await tx.tokenUsage.create({
        data: {
          tokenId: tokenToAllocateId,
          userId: userId,
          activatedAt: new Date(),
        },
      });

      // 4. Return mapped result
      return {
        tokenId: updatedToken.id,
        status: updatedToken.status,
        activeUserId: usage.userId,
        activatedAt: usage.activatedAt,
        expiresAt: new Date(usage.activatedAt.getTime() + 120000),
        createdAt: updatedToken.createdAt,
      };
    });
  }

  async getTokenHistory(tokenId: string, limit: number, offset: number) {
    const result = await this.tokensRepository.findHistory(
      tokenId,
      limit,
      offset,
    );
    if (!result) {
      throw new NotFoundException(`Token with ID ${tokenId} not found`);
    }

    const { total, data } = result;

    const history = data.map((usage) => {
      let durationSeconds: number | null = null;
      if (usage.releasedAt) {
        durationSeconds =
          (usage.releasedAt.getTime() - usage.activatedAt.getTime()) / 1000;
      }

      return {
        userId: usage.userId,
        activatedAt: usage.activatedAt,
        releasedAt: usage.releasedAt,
        durationSeconds,
      };
    });

    return {
      total,
      limit,
      offset,
      data: history,
    };
  }

  async clearAllActiveTokens() {
    return this.prisma.$transaction(async (tx) => {
      const activeTokens = await tx.token.findMany({
        where: { status: TokenStatus.ACTIVE },
        select: { id: true },
      });

      if (activeTokens.length === 0) {
        return { count: 0 };
      }

      const activeTokenIds = activeTokens.map((t) => t.id);

      const updateResult = await tx.token.updateMany({
        where: { id: { in: activeTokenIds } },
        data: { status: TokenStatus.AVAILABLE },
      });

      await tx.tokenUsage.updateMany({
        where: {
          tokenId: { in: activeTokenIds },
          releasedAt: null,
        },
        data: { releasedAt: new Date() },
      });

      return { count: updateResult.count };
    });
  }

  async findAll(status?: TokenStatus) {
    const tokens = await this.tokensRepository.findAll(status);
    const total = await this.tokensRepository.count();
    const available = await this.tokensRepository.count(TokenStatus.AVAILABLE);
    const active = await this.tokensRepository.count(TokenStatus.ACTIVE);

    const data = tokens.map((token) => this.mapToken(token));

    return {
      data,
      meta: {
        total,
        available,
        active,
      },
    };
  }

  async findOne(id: string) {
    const token = await this.tokensRepository.findOne(id);
    if (!token) {
      throw new NotFoundException(`Token with ID ${id} not found`);
    }
    return this.mapToken(token);
  }

  private mapToken(token: any) {
    const activeUsage = token.usageHistory?.[0];
    return {
      tokenId: token.id,
      status: token.status,
      activeUserId: activeUsage?.userId || null,
      activatedAt: activeUsage?.activatedAt || null,
      expiresAt: activeUsage
        ? new Date(activeUsage.activatedAt.getTime() + 120000)
        : null,
      createdAt: token.createdAt,
    };
  }
}
