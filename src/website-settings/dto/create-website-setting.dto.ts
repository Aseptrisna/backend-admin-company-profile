import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsBoolean, IsObject, IsUrl } from 'class-validator';

export class CreateWebsiteSettingDto {
  @ApiProperty({ example: 'My Company Website' })
  @IsString()
  @IsNotEmpty()
  siteTitle: string;

  @ApiProperty({ example: 'Leading the future of technology' })
  @IsString()
  @IsNotEmpty()
  siteTagline: string;

  @ApiProperty({ required: false, example: 'https://example.com/logo.png' })
  @IsString()
  @IsOptional()
  logo?: string;

  @ApiProperty({ required: false, example: 'https://example.com/favicon.ico' })
  @IsString()
  @IsOptional()
  favicon?: string;

  @ApiProperty({ example: 'mycompany.companypro.com' })
  @IsString()
  @IsNotEmpty()
  defaultDomain: string;

  @ApiProperty({ required: false, example: 'www.mycompany.com' })
  @IsString()
  @IsOptional()
  customDomain?: string;

  @ApiProperty({ enum: ['not_configured', 'pending', 'verified', 'failed'], default: 'not_configured' })
  @IsEnum(['not_configured', 'pending', 'verified', 'failed'])
  @IsOptional()
  domainStatus?: string;

  @ApiProperty({ required: false, default: false })
  @IsBoolean()
  @IsOptional()
  sslEnabled?: boolean;

  @ApiProperty({ required: false, example: 'My Company - Leading Technology Solutions' })
  @IsString()
  @IsOptional()
  metaTitle?: string;

  @ApiProperty({ required: false, example: 'We provide innovative technology solutions' })
  @IsString()
  @IsOptional()
  metaDescription?: string;

  @ApiProperty({ required: false, example: 'technology, solutions, innovation' })
  @IsString()
  @IsOptional()
  metaKeywords?: string;

  @ApiProperty({ required: false, example: 'UA-XXXXXXXXX-X' })
  @IsString()
  @IsOptional()
  googleAnalytics?: string;

  @ApiProperty({ required: false, example: 'XXXXXXXXXX' })
  @IsString()
  @IsOptional()
  facebookPixel?: string;

  @ApiProperty({
    required: false,
    example: {
      facebook: 'https://facebook.com/mycompany',
      instagram: 'https://instagram.com/mycompany',
      linkedin: 'https://linkedin.com/company/mycompany',
      twitter: 'https://twitter.com/mycompany',
      youtube: 'https://youtube.com/@mycompany',
      tiktok: 'https://tiktok.com/@mycompany'
    }
  })
  @IsObject()
  @IsOptional()
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    twitter?: string;
    youtube?: string;
    tiktok?: string;
  };

  @ApiProperty({
    example: {
      phone: '+1234567890',
      email: 'contact@mycompany.com',
      address: '123 Main St, City, Country',
      whatsapp: '+1234567890'
    }
  })
  @IsObject()
  @IsNotEmpty()
  contactInfo: {
    phone: string;
    email: string;
    address: string;
    whatsapp?: string;
  };

  @ApiProperty({ required: false, example: '507f1f77bcf86cd799439011' })
  @IsString()
  @IsOptional()
  themeId?: string;
}
