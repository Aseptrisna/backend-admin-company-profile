import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PartnerDocument = Partner & Document;

@Schema({ timestamps: true, versionKey: false })
export class Partner {
  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  logo: string;

  @Prop({ required: true })
  website: string;

  @Prop()
  description?: string;

  @Prop({ required: true, enum: ['active', 'inactive'], default: 'active' })
  status: string;

  @Prop({ default: 0 })
  order: number;
}

export const PartnerSchema = SchemaFactory.createForClass(Partner);

PartnerSchema.index({ companyId: 1, status: 1 });
PartnerSchema.index({ order: 1 });
