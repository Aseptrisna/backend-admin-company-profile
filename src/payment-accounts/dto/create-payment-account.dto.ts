import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsBoolean, IsNumber } from 'class-validator';

export class CreatePaymentAccountDto {
  @ApiProperty({ enum: ['bank_transfer', 'e-wallet'], example: 'bank_transfer' })
  @IsEnum(['bank_transfer', 'e-wallet'])
  @IsNotEmpty()
  type: string;

  @ApiProperty({ example: 'BCA - Main Account' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '1234567890' })
  @IsString()
  @IsNotEmpty()
  accountNumber: string;

  @ApiProperty({ required: false, example: 'PT CompanyPro Indonesia' })
  @IsString()
  @IsOptional()
  accountName?: string;

  @ApiProperty({ required: false, example: 'Bank Central Asia' })
  @IsString()
  @IsOptional()
  bankName?: string;

  @ApiProperty({ required: false, example: 'https://example.com/qr-code.png' })
  @IsString()
  @IsOptional()
  qrCode?: string;

  @ApiProperty({ required: false, example: 'Transfer to this account and upload proof' })
  @IsString()
  @IsOptional()
  instructions?: string;

  @ApiProperty({ required: false, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ required: false, default: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @ApiProperty({ required: false, example: 1, default: 0 })
  @IsNumber()
  @IsOptional()
  order?: number;
}
