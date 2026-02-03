import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Payment, PaymentDocument } from './schemas/payment.schema';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { EmailService } from '../common/email.service';
import { InvoicesService } from '../invoices/invoices.service';
import { FileUploadService } from '../file-upload/file-upload.service';
import * as PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    private emailService: EmailService,
    private invoicesService: InvoicesService,
    private fileUploadService: FileUploadService,
  ) {}

  async create(createPaymentDto: CreatePaymentDto, companyId: string) {
    const payment = new this.paymentModel({
      ...createPaymentDto,
      companyId,
      status: 'pending',
    });
    await payment.save();

    // Auto-generate invoice linked to this payment
    try {
      const invoice = await this.invoicesService.create(
        {
          paymentId: payment._id.toString(),
          subscriptionId: createPaymentDto.subscriptionId,
          items: [
            {
              description: 'Subscription Payment',
              quantity: 1,
              unitPrice: createPaymentDto.amount,
              amount: createPaymentDto.amount,
            },
          ],
          subtotal: createPaymentDto.amount,
          tax: Math.round(createPaymentDto.amount * 0.11),
          taxRate: 11,
          total: Math.round(createPaymentDto.amount * 1.11),
          notes: createPaymentDto.notes,
        },
        companyId,
      );

      // Link invoice to payment
      payment.invoiceId = invoice._id as any;
      await payment.save();
    } catch (error) {
      console.error('Failed to generate invoice:', error);
    }

    return payment.populate(['companyId', 'subscriptionId', 'paymentAccountId', 'invoiceId']);
  }

  async findAll(companyId?: string, filters?: any) {
    const query: any = {};
    if (companyId) query.companyId = companyId;
    if (filters?.status) query.status = filters.status;
    if (filters?.paymentMethod) query.paymentMethod = filters.paymentMethod;

    return this.paymentModel
      .find(query)
      .populate('companyId')
      .populate('subscriptionId')
      .populate('paymentAccountId')
      .populate('verifiedBy')
      .populate('invoiceId')
      .sort({ createdAt: -1 });
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const payment = await this.paymentModel
      .findOne(query)
      .populate('companyId')
      .populate('subscriptionId')
      .populate('paymentAccountId')
      .populate('verifiedBy')
      .populate('invoiceId');

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    return payment;
  }

  async update(id: string, updatePaymentDto: UpdatePaymentDto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const payment = await this.paymentModel.findOneAndUpdate(
      query,
      updatePaymentDto,
      { new: true },
    ).populate('companyId')
      .populate('subscriptionId')
      .populate('paymentAccountId')
      .populate('verifiedBy')
      .populate('invoiceId');

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    return payment;
  }

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const result = await this.paymentModel.findOneAndDelete(query);
    if (!result) {
      throw new NotFoundException('Payment not found');
    }
    return { message: 'Payment deleted successfully' };
  }

  async approve(id: string, userId: string) {
    const payment = await this.paymentModel.findById(id)
      .populate('companyId')
      .populate('subscriptionId')
      .populate('invoiceId');

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== 'pending') {
      throw new BadRequestException('Payment is not in pending status');
    }

    payment.status = 'approved';
    payment.verifiedBy = userId as any;
    payment.verifiedAt = new Date();

    // Mark invoice as paid if invoice exists
    if (payment.invoiceId) {
      try {
        await this.invoicesService.markAsPaid(
          payment.invoiceId.toString(),
          new Date(),
        );
      } catch (error) {
        console.error('Failed to mark invoice as paid:', error);
      }
    }

    // Generate receipt PDF
    try {
      const receiptPath = await this.generateReceipt(payment);
      payment.receiptPath = receiptPath;
    } catch (error) {
      console.error('Failed to generate receipt:', error);
    }

    await payment.save();

    // Send approval email
    try {
      const company = payment.companyId as any;
      await this.sendApprovalEmail(company.email, company.name, payment.amount);
    } catch (error) {
      console.error('Failed to send approval email:', error);
    }

    return payment.populate('verifiedBy');
  }

  async reject(id: string, userId: string, rejectionReason: string) {
    const payment = await this.paymentModel.findById(id)
      .populate('companyId')
      .populate('subscriptionId');

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== 'pending') {
      throw new BadRequestException('Payment is not in pending status');
    }

    payment.status = 'rejected';
    payment.verifiedBy = userId as any;
    payment.verifiedAt = new Date();
    payment.rejectionReason = rejectionReason;
    await payment.save();

    // Send rejection email
    try {
      const company = payment.companyId as any;
      await this.sendRejectionEmail(company.email, company.name, payment.amount, rejectionReason);
    } catch (error) {
      console.error('Failed to send rejection email:', error);
    }

    return payment.populate('verifiedBy');
  }

  async uploadProof(id: string, file: Express.Multer.File, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const payment = await this.paymentModel.findOne(query);
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Delete old payment proof if exists
    if (payment.paymentProof) {
      await this.fileUploadService.deleteFile(payment.paymentProof);
    }

    // Store file path (relative path from uploads directory)
    const relativePath = file.path.replace(/\\/g, '/');
    payment.paymentProof = relativePath;
    await payment.save();

    return payment.populate(['companyId', 'subscriptionId', 'paymentAccountId', 'invoiceId']);
  }

  async verifyPayment(id: string) {
    const payment = await this.paymentModel.findById(id)
      .populate('invoiceId')
      .populate('subscriptionId');

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    const verificationNotes = {
      amountMatch: true,
      isDuplicate: false,
      warnings: [] as string[],
    };

    // Check if payment amount matches invoice total
    if (payment.invoiceId) {
      const invoice = payment.invoiceId as any;
      if (invoice.total !== payment.amount) {
        verificationNotes.amountMatch = false;
        verificationNotes.warnings.push(
          `Payment amount (${payment.amount}) does not match invoice total (${invoice.total})`,
        );
      }
    }

    // Check for duplicate payments
    const duplicates = await this.paymentModel.find({
      _id: { $ne: payment._id },
      companyId: payment.companyId,
      subscriptionId: payment.subscriptionId,
      amount: payment.amount,
      status: { $in: ['pending', 'approved'] },
      createdAt: {
        $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
      },
    });

    if (duplicates.length > 0) {
      verificationNotes.isDuplicate = true;
      verificationNotes.warnings.push(
        `Found ${duplicates.length} similar payment(s) in the last 7 days`,
      );
    }

    payment.verificationNotes = verificationNotes;
    await payment.save();

    return payment.populate(['companyId', 'subscriptionId', 'paymentAccountId', 'invoiceId']);
  }

  async generateReceipt(payment: any): Promise<string> {
    const company = payment.companyId;
    const invoice = payment.invoiceId;

    // Create directory for receipts
    const receiptDir = path.join(process.cwd(), 'uploads', 'receipts', company._id.toString());
    if (!fs.existsSync(receiptDir)) {
      fs.mkdirSync(receiptDir, { recursive: true });
    }

    const receiptNumber = invoice ? invoice.invoiceNumber.replace('INV-', 'RCP-') : `RCP-${payment._id}`;
    const fileName = `${receiptNumber}.pdf`;
    const filePath = path.join(receiptDir, fileName);

    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margin: 50,
          info: {
            Title: `Receipt ${receiptNumber}`,
            Author: 'CompanyPro Admin System',
          },
        });

        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Header with logo placeholder
        doc.fontSize(24).font('Helvetica-Bold').text('RECEIPT', 50, 50);
        doc.fontSize(10).font('Helvetica')
          .text('CompanyPro Admin System', 50, 85)
          .text('Thank you for your payment!', 50, 100);

        // Receipt details box
        doc.rect(50, 130, 495, 100).stroke();
        
        doc.fontSize(12).font('Helvetica-Bold').text('Receipt Details', 60, 140);
        doc.fontSize(10).font('Helvetica')
          .text(`Receipt Number: ${receiptNumber}`, 60, 160)
          .text(`Payment Date: ${this.formatDate(payment.verifiedAt || new Date())}`, 60, 175)
          .text(`Payment Method: ${this.formatPaymentMethod(payment.paymentMethod)}`, 60, 190)
          .text(`Transaction ID: ${payment.transactionId || 'N/A'}`, 60, 205);

        // Customer details
        doc.fontSize(12).font('Helvetica-Bold').text('Bill To:', 50, 250);
        doc.fontSize(10).font('Helvetica')
          .text(company.name, 50, 270)
          .text(company.email, 50, 285)
          .text(company.phone || 'N/A', 50, 300);

        // Payment details table
        const tableTop = 340;
        doc.fontSize(12).font('Helvetica-Bold').text('Payment Details', 50, tableTop);

        // Table header
        doc.fontSize(10).font('Helvetica-Bold');
        doc.rect(50, tableTop + 20, 495, 25).stroke();
        doc.text('Description', 60, tableTop + 28);
        doc.text('Amount', 420, tableTop + 28, { width: 115, align: 'right' });

        // Table content
        doc.font('Helvetica');
        let yPos = tableTop + 50;
        
        const subscription = payment.subscriptionId;
        const description = subscription 
          ? `Subscription: ${subscription.plan || 'N/A'} Plan` 
          : 'Subscription Payment';
        
        doc.text(description, 60, yPos);
        doc.text(`Rp ${this.formatAmount(payment.amount)}`, 420, yPos, { width: 115, align: 'right' });

        yPos += 30;
        doc.moveTo(50, yPos).lineTo(545, yPos).stroke();

        // Total
        yPos += 15;
        doc.fontSize(14).font('Helvetica-Bold');
        doc.text('Total Paid:', 320, yPos);
        doc.text(`Rp ${this.formatAmount(payment.amount)}`, 420, yPos, { width: 115, align: 'right' });

        // Thank you message
        yPos += 60;
        doc.fontSize(11).font('Helvetica')
          .text('Thank you for your business!', 50, yPos, { align: 'center', width: 495 });

        yPos += 20;
        doc.fillColor('#666666')
          .fontSize(9).font('Helvetica')
          .text('This is a computer-generated receipt and is valid without signature.', 50, yPos, { 
            align: 'center', 
            width: 495
          })
          .fillColor('black');

        // Footer
        const footerY = 720;
        doc.fillColor('#999999')
          .fontSize(8).font('Helvetica')
          .text('CompanyPro Admin System - https://companypro.com', 50, footerY, { 
            align: 'center', 
            width: 495 
          })
          .text('For support: admin@companypro.com | +62 21 1234 5678', 50, footerY + 12, { 
            align: 'center', 
            width: 495 
          })
          .fillColor('black');

        doc.end();

        stream.on('finish', () => {
          const relativePath = path.relative(process.cwd(), filePath).replace(/\\/g, '/');
          resolve(relativePath);
        });

        stream.on('error', reject);
      } catch (error) {
        reject(error);
      }
    });
  }

  private formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }

  private formatAmount(amount: number): string {
    return amount.toLocaleString('id-ID');
  }

  private formatPaymentMethod(method: string): string {
    const methodMap: Record<string, string> = {
      bank_transfer: 'Bank Transfer',
      'e-wallet': 'E-Wallet',
      credit_card: 'Credit Card',
    };
    return methodMap[method] || method;
  }

  private async sendApprovalEmail(email: string, name: string, amount: number) {
    await this.emailService['transporter'].sendMail({
      from: process.env.MAIL_FROM || 'CompanyPro <noreply@companypro.com>',
      to: email,
      subject: 'Payment Approved - CompanyPro',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Payment Approved</h2>
          <p>Hi ${name},</p>
          <p>Your payment of <strong>$${amount.toFixed(2)}</strong> has been approved.</p>
          <p>Your subscription is now active. Thank you for your payment!</p>
          <p>Best regards,<br>CompanyPro Team</p>
        </div>
      `,
    });
  }

  private async sendRejectionEmail(email: string, name: string, amount: number, reason: string) {
    await this.emailService['transporter'].sendMail({
      from: process.env.MAIL_FROM || 'CompanyPro <noreply@companypro.com>',
      to: email,
      subject: 'Payment Rejected - CompanyPro',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Payment Rejected</h2>
          <p>Hi ${name},</p>
          <p>Unfortunately, your payment of <strong>$${amount.toFixed(2)}</strong> has been rejected.</p>
          <p><strong>Reason:</strong> ${reason}</p>
          <p>Please resubmit your payment with the correct information.</p>
          <p>Best regards,<br>CompanyPro Team</p>
        </div>
      `,
    });
  }
}
