import { IsUUID } from 'class-validator';

export class ClaimTokenDto {
  @IsUUID()
  userId!: string;
}
