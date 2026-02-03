import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  UseGuards,
  Res,
  StreamableFile,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { MarkPaidDto } from './dto/mark-paid.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import * as fs from 'fs';
import * as path from 'path';

@ApiTags('Invoices')
@Controller('invoices')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Post()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Create invoice (Admin, SuperAdmin)' })
  @ApiResponse({ status: 201, description: 'Invoice created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  create(@Body() createInvoiceDto: CreateInvoiceDto, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : createInvoiceDto['companyId'];
    return this.invoicesService.create(createInvoiceDto, companyId);
  }

  @Get()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get all invoices (Admin gets own company, SuperAdmin gets all)' })
  @ApiResponse({ status: 200, description: 'Invoices retrieved successfully' })
  findAll(@CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.invoicesService.findAll(companyId);
  }

  @Get(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get invoice by ID' })
  @ApiResponse({ status: 200, description: 'Invoice retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.invoicesService.findOne(id, companyId);
  }

  @Get(':id/download')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Download invoice PDF' })
  @ApiResponse({ status: 200, description: 'Invoice PDF downloaded successfully' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async downloadPDF(
    @Param('id') id: string, 
    @CurrentUser() user: any,
    @Res({ passthrough: true }) res: Response,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    const filePath = await this.invoicesService.downloadPDF(id, companyId);
    
    const file = fs.createReadStream(filePath);
    const fileName = path.basename(filePath);
    
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${fileName}"`,
    });

    return new StreamableFile(file);
  }

  @Patch(':id/mark-paid')
  @Roles('superadmin')
  @ApiOperation({ summary: 'Mark invoice as paid (SuperAdmin only)' })
  @ApiResponse({ status: 200, description: 'Invoice marked as paid successfully' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @ApiResponse({ status: 400, description: 'Invoice already paid or cancelled' })
  markAsPaid(
    @Param('id') id: string,
    @Body() markPaidDto: MarkPaidDto,
  ) {
    return this.invoicesService.markAsPaid(id, new Date(markPaidDto.paidDate));
  }
}
