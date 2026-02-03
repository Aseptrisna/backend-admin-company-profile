import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsBoolean } from 'class-validator';

export class CreateThemeDto {
  @ApiProperty({ example: 'Modern Blue' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '#3B82F6' })
  @IsString()
  @IsNotEmpty()
  primaryColor: string;

  @ApiProperty({ example: '#1E40AF' })
  @IsString()
  @IsNotEmpty()
  secondaryColor: string;

  @ApiProperty({ example: '#F59E0B' })
  @IsString()
  @IsNotEmpty()
  accentColor: string;

  @ApiProperty({ example: '#1F2937' })
  @IsString()
  @IsNotEmpty()
  textColor: string;

  @ApiProperty({ example: '#FFFFFF' })
  @IsString()
  @IsNotEmpty()
  backgroundColor: string;

  @ApiProperty({ example: 'Inter, sans-serif' })
  @IsString()
  @IsNotEmpty()
  fontFamily: string;

  @ApiProperty({ example: '16px' })
  @IsString()
  @IsNotEmpty()
  fontSize: string;

  @ApiProperty({ example: '8px' })
  @IsString()
  @IsNotEmpty()
  borderRadius: string;

  @ApiProperty({ enum: ['modern', 'classic', 'minimal', 'corporate'], example: 'modern' })
  @IsEnum(['modern', 'classic', 'minimal', 'corporate'])
  @IsNotEmpty()
  layout: string;

  @ApiProperty({ enum: ['fixed', 'static', 'transparent'], example: 'fixed' })
  @IsEnum(['fixed', 'static', 'transparent'])
  @IsNotEmpty()
  headerStyle: string;

  @ApiProperty({ enum: ['simple', 'detailed', 'minimal'], example: 'simple' })
  @IsEnum(['simple', 'detailed', 'minimal'])
  @IsNotEmpty()
  footerStyle: string;

  @ApiProperty({ enum: ['rounded', 'square', 'pill'], example: 'rounded' })
  @IsEnum(['rounded', 'square', 'pill'])
  @IsNotEmpty()
  buttonStyle: string;

  @ApiProperty({ enum: ['shadow', 'border', 'flat'], example: 'shadow' })
  @IsEnum(['shadow', 'border', 'flat'])
  @IsNotEmpty()
  cardStyle: string;

  @ApiProperty({ enum: ['slow', 'normal', 'fast'], example: 'normal' })
  @IsEnum(['slow', 'normal', 'fast'])
  @IsNotEmpty()
  animationSpeed: string;

  @ApiProperty({ required: false, example: 'https://example.com/preview.jpg' })
  @IsString()
  @IsOptional()
  preview?: string;

  @ApiProperty({ required: false, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ required: false, default: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
