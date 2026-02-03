import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AwardDocument = Award & Document;

@Schema({ timestamps: true, versionKey: false })
export class Award {
  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  issuer: string;

  @Prop()
  description?: string;

  @Prop()
  image?: string;

  @Prop({ required: true })
  year: number;

  @Prop({ default: 0 })
  order: number;

  @Prop({ required: true, enum: ['active', 'inactive'], default: 'active' })
  status: string;
}

export const AwardSchema = SchemaFactory.createForClass(Award);

AwardSchema.index({ companyId: 1, status: 1 });
AwardSchema.index({ year: -1 });
