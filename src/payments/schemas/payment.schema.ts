import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PaymentDocument = Payment & Document;

@Schema({ timestamps: true, versionKey: false })
export class Payment {
  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Subscription', required: true })
  subscriptionId: Types.ObjectId;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true, enum: ['bank_transfer', 'e-wallet', 'credit_card'] })
  paymentMethod: string;

  @Prop({ type: Types.ObjectId, ref: 'PaymentAccount' })
  paymentAccountId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Invoice' })
  invoiceId?: Types.ObjectId;

  @Prop()
  paymentProof?: string;

  @Prop()
  receiptPath?: string;

  @Prop({
    type: {
      amountMatch: Boolean,
      isDuplicate: Boolean,
      warnings: [String],
    },
  })
  verificationNotes?: {
    amountMatch: boolean;
    isDuplicate: boolean;
    warnings: string[];
  };

  @Prop({ required: true, enum: ['pending', 'approved', 'rejected'], default: 'pending' })
  status: string;

  @Prop()
  rejectionReason?: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  verifiedBy?: Types.ObjectId;

  @Prop()
  verifiedAt?: Date;

  @Prop()
  transactionId?: string;

  @Prop()
  notes?: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);

PaymentSchema.index({ companyId: 1, status: 1 });
PaymentSchema.index({ subscriptionId: 1 });
PaymentSchema.index({ createdAt: -1 });
