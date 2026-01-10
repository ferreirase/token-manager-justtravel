import { IsUUID } from 'class-validator';

export class ClaimTokenDto {
  @IsUUID('4', { message: 'userId must be a valid UUID v4' })
  userId: string;
}