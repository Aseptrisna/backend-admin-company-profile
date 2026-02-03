import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TeamDocument = Team & Document;

@Schema({ timestamps: true, versionKey: false })
export class Team {
  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  position: string;

  @Prop()
  photo?: string;

  @Prop()
  bio?: string;

  @Prop()
  email?: string;

  @Prop()
  phone?: string;

  @Prop({ type: Object })
  socialMedia?: {
    linkedin?: string;
    twitter?: string;
    facebook?: string;
  };

  @Prop({ default: 0 })
  order: number;

  @Prop({ required: true, enum: ['active', 'inactive'], default: 'active' })
  status: string;
}

export const TeamSchema = SchemaFactory.createForClass(Team);

TeamSchema.index({ companyId: 1, status: 1 });
TeamSchema.index({ order: 1 });
