import { IsNotEmpty, IsString, IsNumber, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class InvoiceItemDto {
  @ApiProperty({ example: 'Professional Plan Subscription - Monthly' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  quantity: number;

  @ApiProperty({ example: 150000 })
  @IsNotEmpty()
  @IsNumber()
  unitPrice: number;

  @ApiProperty({ example: 150000 })
  @IsNotEmpty()
  @IsNumber()
  amount: number;
}

export class CreateInvoiceDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsNotEmpty()
  @IsString()
  paymentId: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439012', required: false })
  @IsOptional()
  @IsString()
  subscriptionId?: string;

  @ApiProperty({ type: [InvoiceItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemDto)
  items: InvoiceItemDto[];

  @ApiProperty({ example: 150000 })
  @IsNotEmpty()
  @IsNumber()
  subtotal: number;

  @ApiProperty({ example: 16500 })
  @IsNotEmpty()
  @IsNumber()
  tax: number;

  @ApiProperty({ example: 11, default: 11 })
  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @ApiProperty({ example: 166500 })
  @IsNotEmpty()
  @IsNumber()
  total: number;

  @ApiProperty({ example: 'Terima kasih atas pembayaran Anda', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
