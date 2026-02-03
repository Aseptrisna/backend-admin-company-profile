import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Serve static files from uploads directory
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  // Enable CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5175',
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global prefix
  app.setGlobalPrefix('api');

  // Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('CompanyPro Admin API')
    .setDescription('Complete API documentation for CompanyPro SaaS Platform')
    .setVersion('2.0')
    .addBearerAuth()
    .addTag('Auth', 'Authentication & Authorization')
    .addTag('Users', 'User Management (SuperAdmin)')
    .addTag('Companies', 'Company Management (SuperAdmin)')
    .addTag('Themes', 'Website Themes (SuperAdmin)')
    .addTag('Subscriptions', 'Subscription Management')
    .addTag('Payment Accounts', 'Payment Methods (SuperAdmin)')
    .addTag('Payments', 'Payment Verification')
    .addTag('Services', 'Company Services (Admin)')
    .addTag('News', 'News/Blog Management (Admin)')
    .addTag('Portfolio', 'Portfolio/Projects (Admin)')
    .addTag('Gallery', 'Image Gallery (Admin)')
    .addTag('Partners', 'Partners Management (Admin)')
    .addTag('Team', 'Team Members (Admin)')
    .addTag('Careers', 'Job Postings (Admin)')
    .addTag('Awards', 'Awards & Certifications (Admin)')
    .addTag('Website Settings', 'Website Configuration (Admin)')
    .addTag('Menu', 'Menu Management (Admin)')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Server running on http://localhost:${port}/api`);
  console.log(`📚 Swagger docs available at http://localhost:${port}/api/docs`);
}
bootstrap();
