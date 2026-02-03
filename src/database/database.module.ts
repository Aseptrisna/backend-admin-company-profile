import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DatabaseService } from './database.service';

// Import all schemas
import { ThemeSchema } from '../themes/schemas/theme.schema';
import { PaymentAccountSchema } from '../payment-accounts/schemas/payment-account.schema';
import { CompanySchema } from '../companies/schemas/company.schema';
import { UserSchema } from '../users/schemas/user.schema';
import { SubscriptionSchema } from '../subscriptions/schemas/subscription.schema';
import { PaymentSchema } from '../payments/schemas/payment.schema';
import { WebsiteSettingSchema } from '../website-settings/schemas/website-setting.schema';
import { MenuSchema } from '../menu/schemas/menu.schema';
import { ServiceSchema } from '../services/schemas/service.schema';
import { NewsSchema } from '../news/schemas/news.schema';
import { PortfolioSchema } from '../portfolio/schemas/portfolio.schema';
import { GallerySchema } from '../gallery/schemas/gallery.schema';
import { PartnerSchema } from '../partners/schemas/partner.schema';
import { TeamSchema } from '../team/schemas/team.schema';
import { CareerSchema } from '../careers/schemas/career.schema';
import { AwardSchema } from '../awards/schemas/award.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Theme', schema: ThemeSchema },
      { name: 'PaymentAccount', schema: PaymentAccountSchema },
      { name: 'Company', schema: CompanySchema },
      { name: 'User', schema: UserSchema },
      { name: 'Subscription', schema: SubscriptionSchema },
      { name: 'Payment', schema: PaymentSchema },
      { name: 'WebsiteSetting', schema: WebsiteSettingSchema },
      { name: 'Menu', schema: MenuSchema },
      { name: 'Service', schema: ServiceSchema },
      { name: 'News', schema: NewsSchema },
      { name: 'Portfolio', schema: PortfolioSchema },
      { name: 'Gallery', schema: GallerySchema },
      { name: 'Partner', schema: PartnerSchema },
      { name: 'Team', schema: TeamSchema },
      { name: 'Career', schema: CareerSchema },
      { name: 'Award', schema: AwardSchema },
    ]),
  ],
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}
