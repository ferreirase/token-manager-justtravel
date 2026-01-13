import { IsEnum, IsOptional } from 'class-validator';
import { TokenStatus } from '@prisma/client';

export class ListTokensQueryDto {
  @IsOptional()
  @IsEnum(TokenStatus)
  status?: TokenStatus;
}
