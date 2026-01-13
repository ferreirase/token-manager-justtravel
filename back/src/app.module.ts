import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TokensModule } from './tokens/tokens.module';
import { CommonModule } from './common/common.module';
import { TokenExpirationService } from './jobs/token-expiration.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    CommonModule,
    TokensModule,
  ],
  controllers: [AppController],
  providers: [AppService, TokenExpirationService],
})
export class AppModule {}
