import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DatabaseService } from './database.service';

async function bootstrap() {
  console.log('🚀 Initializing database seeder...\n');
  
  const app = await NestFactory.createApplicationContext(AppModule);
  const databaseService = app.get(DatabaseService);

  try {
    await databaseService.seed();
    console.log('\n✅ Seeding completed successfully!');
    console.log('\n📝 Login credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Super Admin:');
    console.log('  Email: superadmin@admin.com');
    console.log('  Password: password123');
    console.log('\nCompany Admins:');
    console.log('  PT Teknologi Maju Indonesia:');
    console.log('    Email: admin@teknologimaju.co.id');
    console.log('    Password: password123');
    console.log('  CV Kreatif Digital Solution:');
    console.log('    Email: admin@kreatifdigital.com');
    console.log('    Password: password123');
    console.log('  PT Solusi Bisnis Profesional:');
    console.log('    Email: admin@solusibisnis.co.id');
    console.log('    Password: password123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }

  await app.close();
  process.exit(0);
}

bootstrap();
