import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CompaniesModule } from './companies/companies.module';
import { ServicesModule } from './services/services.module';
import { NewsModule } from './news/news.module';
import { PortfolioModule } from './portfolio/portfolio.module';
import { GalleryModule } from './gallery/gallery.module';
import { PartnersModule } from './partners/partners.module';
import { TeamModule } from './team/team.module';
import { CareersModule } from './careers/careers.module';
import { AwardsModule } from './awards/awards.module';
import { ThemesModule } from './themes/themes.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { PaymentsModule } from './payments/payments.module';
import { WebsiteSettingsModule } from './website-settings/website-settings.module';
import { MenuModule } from './menu/menu.module';
import { PaymentAccountsModule } from './payment-accounts/payment-accounts.module';
import { DatabaseModule } from './database/database.module';
import { FileUploadModule } from './file-upload/file-upload.module';
import { InvoicesModule } from './invoices/invoices.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/companypro_db'),

    // File Upload (Global)
    FileUploadModule,

    AuthModule,

    UsersModule,

    CompaniesModule,

    ServicesModule,

    NewsModule,

    PortfolioModule,

    GalleryModule,

    PartnersModule,

    TeamModule,

    CareersModule,

    AwardsModule,

    ThemesModule,

    SubscriptionsModule,

    PaymentsModule,

    WebsiteSettingsModule,

    MenuModule,

    PaymentAccountsModule,

    InvoicesModule,

    DatabaseModule,

    // Feature modules will be added here
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
