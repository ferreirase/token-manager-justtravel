import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { TokenStatus } from '@prisma/client';

@Injectable()
export class TokensRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(status?: TokenStatus) {
    return this.prisma.token.findMany({
      where: status ? { status } : undefined,
      include: {
        usageHistory: {
          where: { releasedAt: null },
          take: 1,
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.token.findUnique({
      where: { id },
      include: {
        usageHistory: {
          where: { releasedAt: null },
          take: 1,
        },
      },
    });
  }

  async count(status?: TokenStatus) {
    return this.prisma.token.count({
      where: status ? { status } : undefined,
    });
  }

  async findHistory(tokenId: string, limit: number, offset: number) {
    const tokenExists = await this.prisma.token.count({
      where: { id: tokenId },
    });
    if (tokenExists === 0) return null;

    const [total, data] = await Promise.all([
      this.prisma.tokenUsage.count({ where: { tokenId } }),
      this.prisma.tokenUsage.findMany({
        where: { tokenId },
        orderBy: { activatedAt: 'desc' },
        take: limit,
        skip: offset,
      }),
    ]);

    return { total, data };
  }
}
