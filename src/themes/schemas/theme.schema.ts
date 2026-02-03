import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ThemeDocument = Theme & Document;

@Schema({ timestamps: true, versionKey: false })
export class Theme {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: true })
  primaryColor: string;

  @Prop({ required: true })
  secondaryColor: string;

  @Prop({ required: true })
  accentColor: string;

  @Prop({ required: true })
  textColor: string;

  @Prop({ required: true })
  backgroundColor: string;

  @Prop({ required: true })
  fontFamily: string;

  @Prop({ required: true })
  fontSize: string;

  @Prop({ required: true })
  borderRadius: string;

  @Prop({ required: true, enum: ['modern', 'classic', 'minimal', 'corporate'] })
  layout: string;

  @Prop({ required: true, enum: ['fixed', 'static', 'transparent'] })
  headerStyle: string;

  @Prop({ required: true, enum: ['simple', 'detailed', 'minimal'] })
  footerStyle: string;

  @Prop({ required: true, enum: ['rounded', 'square', 'pill'] })
  buttonStyle: string;

  @Prop({ required: true, enum: ['shadow', 'border', 'flat'] })
  cardStyle: string;

  @Prop({ required: true, enum: ['slow', 'normal', 'fast'] })
  animationSpeed: string;

  @Prop()
  preview?: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isDefault: boolean;
}

export const ThemeSchema = SchemaFactory.createForClass(Theme);

ThemeSchema.index({ isActive: 1 });
ThemeSchema.index({ isDefault: 1 });
