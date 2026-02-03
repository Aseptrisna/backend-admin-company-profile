import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CompanyDocument = Company & Document;

@Schema({ timestamps: true, versionKey: false })
export class Company {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  slug: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: true })
  address: string;

  @Prop()
  logo?: string;

  @Prop()
  description?: string;

  @Prop({ required: true, enum: ['active', 'inactive', 'suspended'], default: 'active' })
  status: string;

  @Prop({ type: Types.ObjectId, ref: 'Subscription' })
  currentSubscriptionId?: Types.ObjectId;
}

export const CompanySchema = SchemaFactory.createForClass(Company);

CompanySchema.index({ slug: 1 }, { unique: true });
CompanySchema.index({ status: 1 });
