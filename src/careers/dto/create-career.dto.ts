import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsArray, IsEnum, IsDate } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCareerDto {
  @ApiProperty({ example: 'Senior Frontend Developer' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Engineering' })
  @IsString()
  @IsNotEmpty()
  department: string;

  @ApiProperty({ enum: ['full-time', 'part-time', 'contract', 'internship'], example: 'full-time' })
  @IsEnum(['full-time', 'part-time', 'contract', 'internship'])
  @IsNotEmpty()
  type: string;

  @ApiProperty({ example: 'Jakarta, Indonesia' })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiProperty({ example: 'We are looking for an experienced frontend developer...' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ required: false, type: [String], example: ['3+ years experience', 'React expertise'] })
  @IsArray()
  @IsOptional()
  requirements?: string[];

  @ApiProperty({ required: false, type: [String], example: ['Build user interfaces', 'Code reviews'] })
  @IsArray()
  @IsOptional()
  responsibilities?: string[];

  @ApiProperty({ required: false, example: '$80,000 - $120,000' })
  @IsString()
  @IsOptional()
  salaryRange?: string;

  @ApiProperty({ enum: ['active', 'inactive', 'closed'], default: 'active' })
  @IsEnum(['active', 'inactive', 'closed'])
  @IsOptional()
  status?: string;

  @ApiProperty({ required: false, example: '2024-12-31T00:00:00.000Z' })
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  closedAt?: Date;
}
