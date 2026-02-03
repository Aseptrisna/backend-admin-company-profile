import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsBoolean, IsNumber } from 'class-validator';

export class CreateMenuDto {
  @ApiProperty({ example: 'Home' })
  @IsString()
  @IsNotEmpty()
  label: string;

  @ApiProperty({ example: '/' })
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty({ enum: ['internal', 'external'], default: 'internal' })
  @IsEnum(['internal', 'external'])
  @IsOptional()
  type?: string;

  @ApiProperty({ required: false, default: true })
  @IsBoolean()
  @IsOptional()
  isVisible?: boolean;

  @ApiProperty({ required: false, example: 1, default: 0 })
  @IsNumber()
  @IsOptional()
  order?: number;

  @ApiProperty({ required: false, example: '507f1f77bcf86cd799439011', description: 'Parent menu ID for sub-menus' })
  @IsString()
  @IsOptional()
  parentId?: string;
}
