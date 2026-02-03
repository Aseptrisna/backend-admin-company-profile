import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { Payment, PaymentSchema } from './schemas/payment.schema';
import { EmailService } from '../common/email.service';
import { InvoicesModule } from '../invoices/invoices.module';
import { FileUploadModule } from '../file-upload/file-upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Payment.name, schema: PaymentSchema }]),
    InvoicesModule,
    FileUploadModule,
  ],
  providers: [PaymentsService, EmailService],
  controllers: [PaymentsController],
  exports: [PaymentsService]
})
export class PaymentsModule {}
