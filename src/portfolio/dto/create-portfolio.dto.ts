import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsArray, IsEnum, IsBoolean, IsDate, IsUrl } from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePortfolioDto {
  @ApiProperty({ example: 'E-Commerce Website Development' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'ABC Company' })
  @IsString()
  @IsNotEmpty()
  client: string;

  @ApiProperty({ example: 'Web Development' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({ example: 'Full-featured e-commerce platform with payment integration' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ required: false, example: 'https://example.com/image.jpg' })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiProperty({ required: false, type: [String], example: ['img1.jpg', 'img2.jpg'] })
  @IsArray()
  @IsOptional()
  gallery?: string[];

  @ApiProperty({ required: false, type: [String], example: ['React', 'Node.js', 'MongoDB'] })
  @IsArray()
  @IsOptional()
  technologies?: string[];

  @ApiProperty({ required: false, example: 'https://project-demo.com' })
  @IsUrl()
  @IsOptional()
  projectUrl?: string;

  @ApiProperty({ required: false, example: '2024-01-15T00:00:00.000Z' })
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  completedAt?: Date;

  @ApiProperty({ enum: ['active', 'inactive'], default: 'active' })
  @IsEnum(['active', 'inactive'])
  @IsOptional()
  status?: string;

  @ApiProperty({ required: false, default: false })
  @IsBoolean()
  @IsOptional()
  featured?: boolean;
}
