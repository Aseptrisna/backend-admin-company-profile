import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SubscriptionDocument = Subscription & Document;

@Schema({ timestamps: true, versionKey: false })
export class Subscription {
  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true, enum: ['basic', 'professional', 'enterprise'] })
  plan: string;

  @Prop({ required: true, enum: ['monthly', 'yearly'] })
  billingCycle: string;

  @Prop({ required: true })
  price: number;

  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;

  @Prop({ required: true, enum: ['active', 'expired', 'cancelled'], default: 'active' })
  status: string;

  @Prop({ default: false })
  autoRenew: boolean;

  @Prop({ type: Object })
  features?: {
    maxWebsites?: number;
    maxStorage?: number; // in MB
    customDomain?: boolean;
    prioritySupport?: boolean;
  };
}

export const SubscriptionSchema = SchemaFactory.createForClass(Subscription);

SubscriptionSchema.index({ companyId: 1, status: 1 });
SubscriptionSchema.index({ endDate: 1 });
