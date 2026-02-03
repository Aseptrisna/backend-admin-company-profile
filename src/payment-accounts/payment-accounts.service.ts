import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PaymentAccount, PaymentAccountDocument } from './schemas/payment-account.schema';
import { CreatePaymentAccountDto } from './dto/create-payment-account.dto';
import { UpdatePaymentAccountDto } from './dto/update-payment-account.dto';
import { FileUploadService } from '../file-upload/file-upload.service';

@Injectable()
export class PaymentAccountsService {
  constructor(
    @InjectModel(PaymentAccount.name) private paymentAccountModel: Model<PaymentAccountDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(createPaymentAccountDto: CreatePaymentAccountDto) {
    const paymentAccount = new this.paymentAccountModel(createPaymentAccountDto);
    return paymentAccount.save();
  }

  async findAll(filters?: any) {
    const query: any = {};
    if (filters?.isActive !== undefined) query.isActive = filters.isActive;
    if (filters?.type) query.type = filters.type;

    const paymentAccounts = await this.paymentAccountModel
      .find(query)
      .sort({ order: 1, createdAt: -1 });

    return paymentAccounts.map(account => this.transformPaymentAccountResponse(account));
  }

  async findOne(id: string) {
    const paymentAccount = await this.paymentAccountModel.findById(id);
    if (!paymentAccount) {
      throw new NotFoundException('Payment account not found');
    }
    return this.transformPaymentAccountResponse(paymentAccount);
  }

  async update(id: string, updatePaymentAccountDto: UpdatePaymentAccountDto) {
    // If updating qrCode with a new path, delete old file
    if (updatePaymentAccountDto.qrCode) {
      const existingAccount = await this.paymentAccountModel.findById(id);
      if (existingAccount?.qrCode && existingAccount.qrCode !== updatePaymentAccountDto.qrCode) {
        await this.fileUploadService.deleteFile(existingAccount.qrCode);
      }
    }

    const paymentAccount = await this.paymentAccountModel.findByIdAndUpdate(
      id,
      updatePaymentAccountDto,
      { new: true },
    );

    if (!paymentAccount) {
      throw new NotFoundException('Payment account not found');
    }
    return this.transformPaymentAccountResponse(paymentAccount);
  }

  async remove(id: string) {
    const paymentAccount = await this.paymentAccountModel.findById(id);
    if (!paymentAccount) {
      throw new NotFoundException('Payment account not found');
    }

    // Delete QR code file if exists
    if (paymentAccount.qrCode) {
      await this.fileUploadService.deleteFile(paymentAccount.qrCode);
    }

    await this.paymentAccountModel.findByIdAndDelete(id);
    return { message: 'Payment account deleted successfully' };
  }

  async findDefault() {
    const paymentAccount = await this.paymentAccountModel.findOne({ isDefault: true });
    return paymentAccount ? this.transformPaymentAccountResponse(paymentAccount) : null;
  }

  async updateQrCode(id: string, file: Express.Multer.File) {
    if (!file) {
      throw new NotFoundException('No file uploaded');
    }

    const paymentAccount = await this.paymentAccountModel.findById(id);
    if (!paymentAccount) {
      throw new NotFoundException('Payment account not found');
    }

    // Delete old QR code if exists
    if (paymentAccount.qrCode) {
      await this.fileUploadService.deleteFile(paymentAccount.qrCode);
    }

    // Update with new QR code path
    paymentAccount.qrCode = file.path;
    await paymentAccount.save();

    return this.transformPaymentAccountResponse(paymentAccount);
  }

  private transformPaymentAccountResponse(paymentAccount: any) {
    const accountObj = paymentAccount.toObject ? paymentAccount.toObject() : paymentAccount;
    return {
      ...accountObj,
      qrCode: accountObj.qrCode ? this.fileUploadService.getFileUrl(accountObj.qrCode) : null,
    };
  }
}
