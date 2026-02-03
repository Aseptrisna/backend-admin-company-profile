import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RejectPaymentDto {
  @ApiProperty({ example: 'Payment proof is not clear' })
  @IsString()
  @IsNotEmpty()
  rejectionReason: string;
}
