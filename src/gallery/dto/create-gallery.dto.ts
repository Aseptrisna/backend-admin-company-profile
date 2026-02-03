import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsNumber } from 'class-validator';

export class CreateGalleryDto {
  @ApiProperty({ example: 'Office Building' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'https://example.com/image.jpg' })
  @IsString()
  @IsNotEmpty()
  image: string;

  @ApiProperty({ required: false, example: 'Our modern office space' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ required: false, example: 'Office' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({ required: false, example: 1, default: 0 })
  @IsNumber()
  @IsOptional()
  order?: number;

  @ApiProperty({ enum: ['active', 'inactive'], default: 'active' })
  @IsEnum(['active', 'inactive'])
  @IsOptional()
  status?: string;
}
