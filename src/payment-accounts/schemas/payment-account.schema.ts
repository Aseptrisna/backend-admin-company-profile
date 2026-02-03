import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PaymentAccountDocument = PaymentAccount & Document;

@Schema({ timestamps: true, versionKey: false })
export class PaymentAccount {
  @Prop({ required: true, enum: ['bank_transfer', 'e-wallet'] })
  type: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  accountNumber: string;

  @Prop()
  accountName?: string;

  @Prop()
  bankName?: string;

  @Prop()
  qrCode?: string;

  @Prop()
  instructions?: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isDefault: boolean;

  @Prop({ default: 0 })
  order: number;
}

export const PaymentAccountSchema = SchemaFactory.createForClass(PaymentAccount);

PaymentAccountSchema.index({ isActive: 1 });
PaymentAccountSchema.index({ order: 1 });
