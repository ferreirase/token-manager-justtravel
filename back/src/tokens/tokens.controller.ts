import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UsePipes,
  ValidationPipe as NestValidationPipe,
  HttpCode,
  HttpStatus,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { TokensService } from './tokens.service';
import { ClaimTokenDto } from './dto/claim-token.dto';
import { Token, TokenState } from '@prisma/client';

@Controller('tokens')
export class TokensController {
  constructor(private readonly tokensService: TokensService) {}

  @Post('claim')
  @UsePipes(new NestValidationPipe())
  async claimToken(@Body() claimTokenDto: ClaimTokenDto): Promise<Token> {
    return this.tokensService.claimToken(claimTokenDto.userId);
  }

  @Get()
  async listTokens(@Query('status') status?: string): Promise<Token[]> {
    if (status && !['AVAILABLE', 'ACTIVE'].includes(status)) {
      throw new BadRequestException('Invalid status parameter. Must be AVAILABLE or ACTIVE.');
    }

    const tokenStatus = status ? status as TokenState : undefined;
    return this.tokensService.listTokens(tokenStatus);
  }

  @Get(':tokenId')
  async getTokenDetail(@Param('tokenId') tokenId: string): Promise<Token> {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(tokenId)) {
      throw new BadRequestException('Invalid tokenId format. Must be a valid UUID.');
    }

    const token = await this.tokensService.getTokenDetail(tokenId);
    if (!token) {
      throw new NotFoundException('Token not found');
    }
    return token;
  }

  @Get(':tokenId/history')
  async getTokenHistory(@Param('tokenId') tokenId: string): Promise<any[]> {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(tokenId)) {
      throw new BadRequestException('Invalid tokenId format. Must be a valid UUID.');
    }

    const history = await this.tokensService.getTokenHistory(tokenId);
    return history;
  }

  @Post('clear-active')
  @HttpCode(HttpStatus.OK)
  async clearActiveTokens(): Promise<{ message: string }> {
    const count = await this.tokensService.clearActiveTokens();
    return { message: `${count} active tokens have been released.` };
  }
}