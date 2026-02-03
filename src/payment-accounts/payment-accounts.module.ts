import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PaymentAccountsService } from './payment-accounts.service';
import { PaymentAccountsController } from './payment-accounts.controller';
import { PaymentAccount, PaymentAccountSchema } from './schemas/payment-account.schema';
import { FileUploadModule } from '../file-upload/file-upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: PaymentAccount.name, schema: PaymentAccountSchema }]),
    FileUploadModule
  ],
  providers: [PaymentAccountsService],
  controllers: [PaymentAccountsController],
  exports: [PaymentAccountsService]
})
export class PaymentAccountsModule {}
