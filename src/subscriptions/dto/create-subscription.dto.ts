import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsEnum, IsNumber, IsDate, IsBoolean, IsOptional, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSubscriptionDto {
  @ApiProperty({ enum: ['basic', 'professional', 'enterprise'], example: 'professional' })
  @IsEnum(['basic', 'professional', 'enterprise'])
  @IsNotEmpty()
  plan: string;

  @ApiProperty({ enum: ['monthly', 'yearly'], example: 'monthly' })
  @IsEnum(['monthly', 'yearly'])
  @IsNotEmpty()
  billingCycle: string;

  @ApiProperty({ example: 99.99 })
  @IsNumber()
  @IsNotEmpty()
  price: number;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  startDate: Date;

  @ApiProperty({ example: '2024-02-01T00:00:00.000Z' })
  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  endDate: Date;

  @ApiProperty({ enum: ['active', 'expired', 'cancelled'], default: 'active' })
  @IsEnum(['active', 'expired', 'cancelled'])
  @IsOptional()
  status?: string;

  @ApiProperty({ required: false, default: false })
  @IsBoolean()
  @IsOptional()
  autoRenew?: boolean;

  @ApiProperty({
    required: false,
    example: {
      maxWebsites: 5,
      maxStorage: 10240,
      customDomain: true,
      prioritySupport: true
    }
  })
  @IsObject()
  @IsOptional()
  features?: {
    maxWebsites?: number;
    maxStorage?: number;
    customDomain?: boolean;
    prioritySupport?: boolean;
  };
}
