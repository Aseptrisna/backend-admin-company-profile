import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type WebsiteSettingDocument = WebsiteSetting & Document;

@Schema({ timestamps: true, versionKey: false })
export class WebsiteSetting {
  @Prop({ type: Types.ObjectId, ref: 'Company', required: true, unique: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  siteTitle: string;

  @Prop({ required: true })
  siteTagline: string;

  @Prop()
  logo?: string;

  @Prop()
  favicon?: string;

  @Prop({ required: true })
  defaultDomain: string;

  @Prop()
  customDomain?: string;

  @Prop({ required: true, enum: ['not_configured', 'pending', 'verified', 'failed'], default: 'not_configured' })
  domainStatus: string;

  @Prop({ default: false })
  sslEnabled: boolean;

  @Prop()
  metaTitle?: string;

  @Prop()
  metaDescription?: string;

  @Prop()
  metaKeywords?: string;

  @Prop()
  googleAnalytics?: string;

  @Prop()
  facebookPixel?: string;

  @Prop({ type: Object })
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    twitter?: string;
    youtube?: string;
    tiktok?: string;
  };

  @Prop({ type: Object, required: true })
  contactInfo: {
    phone: string;
    email: string;
    address: string;
    whatsapp?: string;
  };

  @Prop({ type: Types.ObjectId, ref: 'Theme' })
  themeId?: Types.ObjectId;
}

export const WebsiteSettingSchema = SchemaFactory.createForClass(WebsiteSetting);

WebsiteSettingSchema.index({ companyId: 1 }, { unique: true });
