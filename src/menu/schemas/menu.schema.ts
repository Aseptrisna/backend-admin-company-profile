import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MenuDocument = Menu & Document;

@Schema({ timestamps: true, versionKey: false })
export class Menu {
  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  label: string;

  @Prop({ required: true })
  url: string;

  @Prop({ required: true, enum: ['internal', 'external'], default: 'internal' })
  type: string;

  @Prop({ default: true })
  isVisible: boolean;

  @Prop({ default: 0 })
  order: number;

  @Prop({ type: Types.ObjectId, ref: 'Menu' })
  parentId?: Types.ObjectId;
}

export const MenuSchema = SchemaFactory.createForClass(Menu);

MenuSchema.index({ companyId: 1, isVisible: 1 });
MenuSchema.index({ order: 1 });
