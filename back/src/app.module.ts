import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TokensModule } from './tokens/tokens.module';
import { PrismaService } from './common/services/prisma.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TokensModule,
  ],
  providers: [
    PrismaService,
  ],
})
export class AppModule {}