import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsEnum, IsNumber, IsOptional } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsString()
  @IsNotEmpty()
  subscriptionId: string;

  @ApiProperty({ example: 99.99 })
  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @ApiProperty({ enum: ['bank_transfer', 'e-wallet', 'credit_card'], example: 'bank_transfer' })
  @IsEnum(['bank_transfer', 'e-wallet', 'credit_card'])
  @IsNotEmpty()
  paymentMethod: string;

  @ApiProperty({ required: false, example: '507f1f77bcf86cd799439011' })
  @IsString()
  @IsOptional()
  paymentAccountId?: string;

  @ApiProperty({ required: false, example: 'https://example.com/payment-proof.jpg' })
  @IsString()
  @IsOptional()
  paymentProof?: string;

  @ApiProperty({ required: false, example: 'TRX123456789' })
  @IsString()
  @IsOptional()
  transactionId?: string;

  @ApiProperty({ required: false, example: 'Payment for professional plan' })
  @IsString()
  @IsOptional()
  notes?: string;
}
