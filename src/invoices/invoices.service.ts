import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Invoice, InvoiceDocument } from './schemas/invoice.schema';
import { Company, CompanyDocument } from '../companies/schemas/company.schema';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import * as PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class InvoicesService {
  constructor(
    @InjectModel(Invoice.name) private invoiceModel: Model<InvoiceDocument>,
    @InjectModel(Company.name) private companyModel: Model<CompanyDocument>,
  ) {}

  async create(createInvoiceDto: CreateInvoiceDto, companyId: string) {
    // Calculate due date (7 days from issue date)
    const issueDate = new Date();
    const dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + 7);

    // Create invoice without PDF path first
    const invoice = new this.invoiceModel({
      ...createInvoiceDto,
      companyId,
      issueDate,
      dueDate,
      status: 'pending',
      pdfPath: '', // Will be set after PDF generation
    });

    // Save to get the invoice number
    await invoice.save();

    // Generate PDF
    const company = await this.companyModel.findById(companyId);
    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const pdfPath = await this.generatePDF(invoice, company);
    
    // Update invoice with PDF path
    invoice.pdfPath = pdfPath;
    await invoice.save();

    return invoice.populate(['companyId', 'paymentId', 'subscriptionId']);
  }

  async findAll(companyId?: string) {
    const query: any = {};
    if (companyId) query.companyId = companyId;

    return this.invoiceModel
      .find(query)
      .populate('companyId')
      .populate('paymentId')
      .populate('subscriptionId')
      .sort({ createdAt: -1 });
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const invoice = await this.invoiceModel
      .findOne(query)
      .populate('companyId')
      .populate('paymentId')
      .populate('subscriptionId');

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }
    return invoice;
  }

  async findByPayment(paymentId: string) {
    return this.invoiceModel
      .findOne({ paymentId })
      .populate('companyId')
      .populate('paymentId')
      .populate('subscriptionId');
  }

  async markAsPaid(invoiceId: string, paidDate: Date) {
    const invoice = await this.invoiceModel.findById(invoiceId);
    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    if (invoice.status === 'paid') {
      throw new BadRequestException('Invoice is already marked as paid');
    }

    if (invoice.status === 'cancelled') {
      throw new BadRequestException('Cannot mark cancelled invoice as paid');
    }

    invoice.status = 'paid';
    invoice.paidDate = paidDate;
    await invoice.save();

    return invoice.populate(['companyId', 'paymentId', 'subscriptionId']);
  }

  async generatePDF(invoice: any, company: any): Promise<string> {
    // Create directory for company invoices
    const invoiceDir = path.join(process.cwd(), 'uploads', 'invoices', company._id.toString());
    if (!fs.existsSync(invoiceDir)) {
      fs.mkdirSync(invoiceDir, { recursive: true });
    }

    const fileName = `${invoice.invoiceNumber}.pdf`;
    const filePath = path.join(invoiceDir, fileName);

    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ 
          size: 'A4', 
          margin: 50,
          info: {
            Title: `Invoice ${invoice.invoiceNumber}`,
            Author: 'CompanyPro Admin System',
          }
        });

        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Header - Company Info
        doc.fontSize(20).font('Helvetica-Bold').text('INVOICE', 50, 50);
        doc.fontSize(10).font('Helvetica')
           .text('CompanyPro Admin System', 50, 75)
           .text('Jl. Contoh No. 123, Jakarta 12345', 50, 90)
           .text('Email: admin@companypro.com', 50, 105)
           .text('Phone: +62 21 1234 5678', 50, 120);

        // Invoice Number & Date (Right side)
        doc.fontSize(10).font('Helvetica-Bold')
           .text(`No. Invoice: ${invoice.invoiceNumber}`, 350, 75, { align: 'right', width: 200 });
        doc.font('Helvetica')
           .text(`Tanggal: ${this.formatDate(invoice.issueDate)}`, 350, 90, { align: 'right', width: 200 })
           .text(`Jatuh Tempo: ${this.formatDate(invoice.dueDate)}`, 350, 105, { align: 'right', width: 200 });

        // Line separator
        doc.moveTo(50, 140).lineTo(550, 140).stroke();

        // Bill To Section
        doc.fontSize(12).font('Helvetica-Bold').text('Kepada:', 50, 160);
        doc.fontSize(10).font('Helvetica')
           .text(company.name, 50, 180)
           .text(company.address, 50, 195)
           .text(`Email: ${company.email}`, 50, 210)
           .text(`Phone: ${company.phone}`, 50, 225);

        // Items Table Header
        const tableTop = 270;
        doc.fontSize(10).font('Helvetica-Bold');
        doc.text('Deskripsi', 50, tableTop);
        doc.text('Jumlah', 320, tableTop, { width: 60, align: 'center' });
        doc.text('Harga Satuan', 390, tableTop, { width: 80, align: 'right' });
        doc.text('Total', 480, tableTop, { width: 70, align: 'right' });

        // Line under header
        doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

        // Items
        let yPosition = tableTop + 25;
        doc.font('Helvetica');
        
        invoice.items.forEach((item: any) => {
          doc.text(item.description, 50, yPosition, { width: 260 });
          doc.text(item.quantity.toString(), 320, yPosition, { width: 60, align: 'center' });
          doc.text(this.formatCurrency(item.unitPrice), 390, yPosition, { width: 80, align: 'right' });
          doc.text(this.formatCurrency(item.amount), 480, yPosition, { width: 70, align: 'right' });
          yPosition += 20;
        });

        // Line before totals
        yPosition += 10;
        doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke();

        // Totals
        yPosition += 20;
        doc.text('Subtotal:', 390, yPosition, { width: 80, align: 'right' });
        doc.text(this.formatCurrency(invoice.subtotal), 480, yPosition, { width: 70, align: 'right' });

        yPosition += 20;
        doc.text(`PPN (${invoice.taxRate}%):`, 390, yPosition, { width: 80, align: 'right' });
        doc.text(this.formatCurrency(invoice.tax), 480, yPosition, { width: 70, align: 'right' });

        yPosition += 20;
        doc.fontSize(12).font('Helvetica-Bold');
        doc.text('Total:', 390, yPosition, { width: 80, align: 'right' });
        doc.text(this.formatCurrency(invoice.total), 480, yPosition, { width: 70, align: 'right' });

        // Status badge
        yPosition += 40;
        doc.fontSize(10).font('Helvetica');
        const statusText = this.getStatusText(invoice.status);
        const statusColor = this.getStatusColor(invoice.status);
        doc.fillColor(statusColor)
           .text(`Status: ${statusText}`, 50, yPosition);
        doc.fillColor('black');

        // Notes if any
        if (invoice.notes) {
          yPosition += 40;
          doc.fontSize(10).font('Helvetica-Bold').text('Catatan:', 50, yPosition);
          doc.font('Helvetica').text(invoice.notes, 50, yPosition + 15, { width: 500 });
        }

        // Footer
        const footerY = 720;
        doc.fontSize(8).font('Helvetica')
           .text('Terima kasih atas kepercayaan Anda menggunakan layanan kami.', 50, footerY, { align: 'center', width: 500 })
           .text('Untuk pertanyaan, hubungi: admin@companypro.com', 50, footerY + 12, { align: 'center', width: 500 });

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
    return new Date(date).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  }

  private getStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      pending: 'Menunggu Pembayaran',
      paid: 'Lunas',
      overdue: 'Jatuh Tempo',
      cancelled: 'Dibatalkan',
    };
    return statusMap[status] || status;
  }

  private getStatusColor(status: string): string {
    const colorMap: Record<string, string> = {
      pending: '#FFA500',
      paid: '#28A745',
      overdue: '#DC3545',
      cancelled: '#6C757D',
    };
    return colorMap[status] || '#000000';
  }

  async downloadPDF(id: string, companyId?: string): Promise<string> {
    const invoice = await this.findOne(id, companyId);
    
    const fullPath = path.join(process.cwd(), invoice.pdfPath);
    
    if (!fs.existsSync(fullPath)) {
      throw new NotFoundException('Invoice PDF file not found');
    }
    
    return fullPath;
  }
}
