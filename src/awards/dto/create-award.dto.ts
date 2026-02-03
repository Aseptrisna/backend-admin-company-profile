import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsNumber } from 'class-validator';

export class CreateAwardDto {
  @ApiProperty({ example: 'Best Innovation Award 2024' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Tech Innovation Association' })
  @IsString()
  @IsNotEmpty()
  issuer: string;

  @ApiProperty({ required: false, example: 'Awarded for outstanding innovation in technology' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ required: false, example: 'https://example.com/certificate.jpg' })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiProperty({ example: 2024 })
  @IsNumber()
  @IsNotEmpty()
  year: number;

  @ApiProperty({ required: false, example: 1, default: 0 })
  @IsNumber()
  @IsOptional()
  order?: number;

  @ApiProperty({ enum: ['active', 'inactive'], default: 'active' })
  @IsEnum(['active', 'inactive'])
  @IsOptional()
  status?: string;
}
