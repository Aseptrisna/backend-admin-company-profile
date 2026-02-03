import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type NewsDocument = News & Document;

@Schema({ timestamps: true, versionKey: false })
export class News {
  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true, unique: true })
  slug: string;

  @Prop({ required: true })
  excerpt: string;

  @Prop({ required: true })
  content: string;

  @Prop()
  image?: string;

  @Prop({ required: true })
  category: string;

  @Prop({ required: true })
  author: string;

  @Prop()
  publishedAt?: Date;

  @Prop({ required: true, enum: ['draft', 'published'], default: 'draft' })
  status: string;

  @Prop({ default: false })
  featured: boolean;
}

export const NewsSchema = SchemaFactory.createForClass(News);

NewsSchema.index({ companyId: 1, status: 1 });
NewsSchema.index({ slug: 1 });
NewsSchema.index({ publishedAt: -1 });
