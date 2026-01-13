import { Module } from '@nestjs/common';
import { TokensService } from './tokens.service';
import { TokensController } from './tokens.controller';
import { TokensRepository } from './tokens.repository';
import { PrismaService } from '../common/prisma.service';

@Module({
  controllers: [TokensController],
  providers: [TokensService, TokensRepository],
})
export class TokensModule {}
