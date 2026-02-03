import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsNumber, IsUrl } from 'class-validator';

export class CreatePartnerDto {
  @ApiProperty({ example: 'Google Inc.' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'https://example.com/logo.png' })
  @IsString()
  @IsNotEmpty()
  logo: string;

  @ApiProperty({ example: 'https://www.google.com' })
  @IsUrl()
  @IsNotEmpty()
  website: string;

  @ApiProperty({ required: false, example: 'Technology partner' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: ['active', 'inactive'], default: 'active' })
  @IsEnum(['active', 'inactive'])
  @IsOptional()
  status?: string;

  @ApiProperty({ required: false, example: 1, default: 0 })
  @IsNumber()
  @IsOptional()
  order?: number;
}
