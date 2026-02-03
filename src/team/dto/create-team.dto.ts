import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsNumber, IsEmail, IsObject } from 'class-validator';

export class CreateTeamDto {
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'CEO & Founder' })
  @IsString()
  @IsNotEmpty()
  position: string;

  @ApiProperty({ required: false, example: 'https://example.com/photo.jpg' })
  @IsString()
  @IsOptional()
  photo?: string;

  @ApiProperty({ required: false, example: 'Experienced leader with 10+ years in tech industry' })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({ required: false, example: 'john@example.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ required: false, example: '+1234567890' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({
    required: false,
    example: {
      linkedin: 'https://linkedin.com/in/johndoe',
      twitter: 'https://twitter.com/johndoe',
      facebook: 'https://facebook.com/johndoe'
    }
  })
  @IsObject()
  @IsOptional()
  socialMedia?: {
    linkedin?: string;
    twitter?: string;
    facebook?: string;
  };

  @ApiProperty({ required: false, example: 1, default: 0 })
  @IsNumber()
  @IsOptional()
  order?: number;

  @ApiProperty({ enum: ['active', 'inactive'], default: 'active' })
  @IsEnum(['active', 'inactive'])
  @IsOptional()
  status?: string;
}
