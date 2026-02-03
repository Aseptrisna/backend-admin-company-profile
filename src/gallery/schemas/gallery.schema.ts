import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type GalleryDocument = Gallery & Document;

@Schema({ timestamps: true, versionKey: false })
export class Gallery {
  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  image: string;

  @Prop()
  description?: string;

  @Prop()
  category?: string;

  @Prop({ default: 0 })
  order: number;

  @Prop({ required: true, enum: ['active', 'inactive'], default: 'active' })
  status: string;
}

export const GallerySchema = SchemaFactory.createForClass(Gallery);

GallerySchema.index({ companyId: 1, status: 1 });
GallerySchema.index({ order: 1 });
