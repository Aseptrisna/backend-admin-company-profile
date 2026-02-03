import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CareerDocument = Career & Document;

@Schema({ timestamps: true, versionKey: false })
export class Career {
  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  department: string;

  @Prop({ required: true, enum: ['full-time', 'part-time', 'contract', 'internship'] })
  type: string;

  @Prop({ required: true })
  location: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: [String], default: [] })
  requirements: string[];

  @Prop({ type: [String], default: [] })
  responsibilities: string[];

  @Prop()
  salaryRange?: string;

  @Prop({ required: true, enum: ['active', 'inactive', 'closed'], default: 'active' })
  status: string;

  @Prop()
  closedAt?: Date;
}

export const CareerSchema = SchemaFactory.createForClass(Career);

CareerSchema.index({ companyId: 1, status: 1 });
CareerSchema.index({ department: 1 });
