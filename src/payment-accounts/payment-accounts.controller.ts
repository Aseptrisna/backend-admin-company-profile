import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { PaymentAccountsService } from './payment-accounts.service';
import { CreatePaymentAccountDto } from './dto/create-payment-account.dto';
import { UpdatePaymentAccountDto } from './dto/update-payment-account.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { multerOptions } from '../file-upload/multer.config';

@ApiTags('Payment Accounts')
@Controller('payment-accounts')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class PaymentAccountsController {
  constructor(private readonly paymentAccountsService: PaymentAccountsService) {}

  @Post()
  @Roles('superadmin')
  @ApiOperation({ summary: 'Create payment account (SuperAdmin only)' })
  @ApiResponse({ status: 201, description: 'Payment account created successfully' })
  create(@Body() createPaymentAccountDto: CreatePaymentAccountDto) {
    return this.paymentAccountsService.create(createPaymentAccountDto);
  }

  @Get()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get all payment accounts' })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'type', required: false, enum: ['bank_transfer', 'e-wallet'] })
  @ApiResponse({ status: 200, description: 'Payment accounts retrieved successfully' })
  findAll(
    @Query('isActive') isActive: boolean,
    @Query('type') type: string,
  ) {
    return this.paymentAccountsService.findAll({ isActive, type });
  }

  @Get('default')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get default payment account' })
  @ApiResponse({ status: 200, description: 'Default payment account retrieved successfully' })
  findDefault() {
    return this.paymentAccountsService.findDefault();
  }

  @Get(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get payment account by ID' })
  @ApiResponse({ status: 200, description: 'Payment account retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Payment account not found' })
  findOne(@Param('id') id: string) {
    return this.paymentAccountsService.findOne(id);
  }

  @Patch(':id')
  @Roles('superadmin')
  @ApiOperation({ summary: 'Update payment account (SuperAdmin only)' })
  @ApiResponse({ status: 200, description: 'Payment account updated successfully' })
  @ApiResponse({ status: 404, description: 'Payment account not found' })
  update(@Param('id') id: string, @Body() updatePaymentAccountDto: UpdatePaymentAccountDto) {
    return this.paymentAccountsService.update(id, updatePaymentAccountDto);
  }

  @Post(':id/upload-qr')
  @Roles('superadmin')
  @UseInterceptors(FileInterceptor('qrCode', multerOptions))
  @ApiOperation({ summary: 'Upload payment account QR code (SuperAdmin only)' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'QR code uploaded successfully' })
  @ApiResponse({ status: 404, description: 'Payment account not found' })
  uploadQrCode(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.paymentAccountsService.updateQrCode(id, file);
  }

  @Delete(':id')
  @Roles('superadmin')
  @ApiOperation({ summary: 'Delete payment account (SuperAdmin only)' })
  @ApiResponse({ status: 200, description: 'Payment account deleted successfully' })
  @ApiResponse({ status: 404, description: 'Payment account not found' })
  remove(@Param('id') id: string) {
    return this.paymentAccountsService.remove(id);
  }
}
