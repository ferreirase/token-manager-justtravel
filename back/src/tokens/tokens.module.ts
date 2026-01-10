import { Module } from '@nestjs/common';
import { TokensService } from './tokens.service';
import { TokensController } from './tokens.controller';
import { TokensRepository } from './tokens.repository';
import { PrismaService } from '../common/services/prisma.service';

@Module({
  controllers: [TokensController],
  providers: [TokensService, TokensRepository, PrismaService],
  exports: [TokensService],
})
export class TokensModule {}