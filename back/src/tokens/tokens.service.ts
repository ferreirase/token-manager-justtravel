import { Injectable, BadRequestException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TokensRepository } from './tokens.repository';
import { Prisma, Token, TokenState } from '@prisma/client';
import pino from 'pino';

@Injectable()
export class TokensService {
  private readonly logger = pino({ name: 'TokensService' });

  constructor(private readonly tokensRepository: TokensRepository) {}

  async claimToken(userId: string): Promise<Token> {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(userId)) {
      throw new BadRequestException('Invalid userId format. Must be a valid UUID.');
    }

    return await this.tokensRepository.runInTransaction(async (tx) => {
      const availableTokenResult = await tx.$queryRaw(
        Prisma.sql`SELECT * FROM "Token" WHERE "state" = ${TokenState.AVAILABLE} ORDER BY RANDOM() LIMIT 1 FOR UPDATE`
      ) as Token[];

      let token = availableTokenResult?.[0] || null;

      if (!token) {
        const oldestActiveTokenResult = await tx.$queryRaw(
          Prisma.sql`SELECT * FROM "Token" WHERE "state" = ${TokenState.ACTIVE} ORDER BY "claimedAt" ASC LIMIT 1 FOR UPDATE`
        ) as Token[];

        const oldestActiveToken = oldestActiveTokenResult?.[0] || null;

        if (oldestActiveToken) {
          await tx.token.update({
            where: { tokenId: oldestActiveToken.tokenId },
            data: {
              state: 'AVAILABLE',
              currentUserId: null,
              claimedAt: null,
              expiresAt: null,
            },
          });

          await tx.tokenHistoryEntry.updateMany({
            where: {
              tokenId: oldestActiveToken.tokenId,
              releaseTimestamp: null,
            },
            data: {
              releaseTimestamp: new Date(),
            },
          });
        }
      }

      const finalTokenResult = await tx.$queryRaw(
        Prisma.sql`SELECT * FROM "Token" WHERE "state" = ${TokenState.AVAILABLE} ORDER BY RANDOM() LIMIT 1 FOR UPDATE`
      ) as Token[];

      token = finalTokenResult?.[0] || null;

      if (!token) {
        throw new BadRequestException('No available tokens to claim');
      }

      const now = new Date();
      const expiresAt = new Date(now.getTime() + 2 * 60 * 1000);

      const updatedToken = await tx.token.update({
        where: { tokenId: token.tokenId },
        data: {
          state: TokenState.ACTIVE,
          currentUserId: userId,
          claimedAt: now,
          expiresAt: expiresAt,
        },
      });

      await tx.tokenHistoryEntry.create({
        data: {
          tokenId: updatedToken.tokenId,
          userId: userId,
          activationTimestamp: now,
        },
      });

      return updatedToken;
    });
  }

  async listTokens(status?: TokenState): Promise<Token[]> {
    return this.tokensRepository.findTokensByStatus(status);
  }

  async getTokenDetail(tokenId: string): Promise<Token | null> {
    return this.tokensRepository.findTokenById(tokenId);
  }

  async getTokenHistory(tokenId: string): Promise<any[]> {
    return this.tokensRepository.getTokenHistory(tokenId);
  }

  async clearActiveTokens(): Promise<number> {
    return this.tokensRepository.clearAllActiveTokens();
  }

  async findExpiredTokens(): Promise<Token[]> {
    return this.tokensRepository.findExpiredTokens();
  }

  @Cron(CronExpression.EVERY_30_SECONDS)
  async handleTokenExpiration(): Promise<void> {
    this.logger.info('Running token expiration check...');

    try {
      const expiredTokens = await this.findExpiredTokens();

      if (expiredTokens.length === 0) {
        this.logger.info('No expired tokens to process');
        return;
      }

      this.logger.info({ count: expiredTokens.length }, 'Found expired tokens to process');

      for (const token of expiredTokens) {
        await this.tokensRepository.updateToken(token.tokenId, {
          state: TokenState.AVAILABLE,
          currentUserId: null,
          claimedAt: null,
          expiresAt: null,
        });

        await this.tokensRepository.prisma.tokenHistoryEntry.updateMany({
          where: {
            tokenId: token.tokenId,
            userId: token.currentUserId!,
            releaseTimestamp: null,
          },
          data: {
            releaseTimestamp: new Date(),
          },
        });
      }

      this.logger.info({ count: expiredTokens.length }, 'Successfully processed expired tokens');
    } catch (error) {
      this.logger.error({ error: error.message, stack: error.stack }, 'Error processing expired tokens');
    }
  }
}
