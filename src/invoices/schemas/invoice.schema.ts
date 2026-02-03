import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type InvoiceDocument = Invoice & Document;

class InvoiceItem {
  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  unitPrice: number;

  @Prop({ required: true })
  amount: number;
}

@Schema({ timestamps: true, versionKey: false })
export class Invoice {
  @Prop({ required: true, unique: true })
  invoiceNumber: string;

  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Payment', required: true })
  paymentId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Subscription' })
  subscriptionId?: Types.ObjectId;

  @Prop({ type: [InvoiceItem], required: true })
  items: InvoiceItem[];

  @Prop({ required: true })
  subtotal: number;

  @Prop({ required: true })
  tax: number;

  @Prop({ required: true, default: 11 })
  taxRate: number;

  @Prop({ required: true })
  total: number;

  @Prop({ required: true, default: () => new Date() })
  issueDate: Date;

  @Prop({ required: true })
  dueDate: Date;

  @Prop()
  paidDate?: Date;

  @Prop({ required: true, enum: ['pending', 'paid', 'overdue', 'cancelled'], default: 'pending' })
  status: string;

  @Prop({ required: true })
  pdfPath: string;

  @Prop()
  notes?: string;
}

export const InvoiceSchema = SchemaFactory.createForClass(Invoice);

// Pre-save hook to auto-generate invoice number
InvoiceSchema.pre('save', async function() {
  if (!this.isNew) {
    return;
  }

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const prefix = `INV-${year}${month}`;

  // Find the latest invoice for this month
  const Invoice = this.constructor as any;
  const lastInvoice = await Invoice.findOne({
    invoiceNumber: new RegExp(`^${prefix}-`)
  }).sort({ invoiceNumber: -1 });

  let sequence = 1;
  if (lastInvoice) {
    const lastSequence = parseInt(lastInvoice.invoiceNumber.split('-').pop());
    sequence = lastSequence + 1;
  }

  this.invoiceNumber = `${prefix}-${String(sequence).padStart(5, '0')}`;
});

InvoiceSchema.index({ companyId: 1, status: 1 });
InvoiceSchema.index({ paymentId: 1 });
InvoiceSchema.index({ invoiceNumber: 1 }, { unique: true });
InvoiceSchema.index({ issueDate: -1 });
