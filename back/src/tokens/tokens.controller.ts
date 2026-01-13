import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Body,
  Query,
} from '@nestjs/common';
import { TokensService } from './tokens.service';
import { ListTokensQueryDto } from './dto/list-tokens-query.dto';
import { ClaimTokenDto } from './dto/claim-token.dto';
import { HistoryQueryDto } from './dto/history-query.dto';

@Controller('tokens')
export class TokensController {
  constructor(private readonly tokensService: TokensService) {}

  @Post('clear-active')
  clearActive() {
    return this.tokensService.clearAllActiveTokens();
  }

  @Post('claim')
  claim(@Body() claimTokenDto: ClaimTokenDto) {
    return this.tokensService.claimToken(claimTokenDto.userId);
  }

  @Get(':tokenId/history')
  getHistory(
    @Param('tokenId', ParseUUIDPipe) tokenId: string,
    @Query() query: HistoryQueryDto,
  ) {
    return this.tokensService.getTokenHistory(
      tokenId,
      query.limit,
      query.offset,
    );
  }

  @Get()
  findAll(@Query() query: ListTokensQueryDto) {
    return this.tokensService.findAll(query.status);
  }

  @Get(':tokenId')
  findOne(@Param('tokenId', ParseUUIDPipe) tokenId: string) {
    return this.tokensService.findOne(tokenId);
  }
}
