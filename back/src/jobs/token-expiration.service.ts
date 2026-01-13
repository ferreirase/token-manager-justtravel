import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../common/prisma.service';
import { TokenStatus } from '@prisma/client';

@Injectable()
export class TokenExpirationService {
  private readonly logger = new Logger(TokenExpirationService.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron('*/30 * * * * *')
  async handleExpiration() {
    try {
      const expiredThreshold = new Date(Date.now() - 120000); // 2 minutes ago

      await this.prisma.$transaction(async (tx) => {
        // 1. Find expired ACTIVE tokens
        const expiredTokens = await tx.token.findMany({
          where: {
            status: TokenStatus.ACTIVE,
            updatedAt: { lt: expiredThreshold },
          },
          select: { id: true },
        });

        if (expiredTokens.length === 0) {
          return;
        }

        const expiredTokenIds = expiredTokens.map((t) => t.id);

        // 2. Update Tokens status to AVAILABLE
        await tx.token.updateMany({
          where: { id: { in: expiredTokenIds } },
          data: { status: TokenStatus.AVAILABLE },
        });

        // 3. Close open usage records
        await tx.tokenUsage.updateMany({
          where: {
            tokenId: { in: expiredTokenIds },
            releasedAt: null,
          },
          data: { releasedAt: new Date() },
        });

        this.logger.log(`Released ${expiredTokens.length} expired tokens.`);
      });
    } catch (error) {
      this.logger.error('Error in token expiration job', error);
    }
  }
}
