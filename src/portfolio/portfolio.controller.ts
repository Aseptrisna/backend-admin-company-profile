import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, UseInterceptors, UploadedFile, UploadedFiles } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { PortfolioService } from './portfolio.service';
import { CreatePortfolioDto } from './dto/create-portfolio.dto';
import { UpdatePortfolioDto } from './dto/update-portfolio.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { multerOptions, multerOptionsMultiple } from '../file-upload/multer.config';

@ApiTags('Portfolio')
@Controller('portfolio')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Post()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Create portfolio item' })
  @ApiResponse({ status: 201, description: 'Portfolio created successfully' })
  create(@Body() createPortfolioDto: CreatePortfolioDto, @CurrentUser() user: any) {
    return this.portfolioService.create(createPortfolioDto, user.companyId);
  }

  @Get()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get all portfolio items' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'inactive'] })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'featured', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Portfolio retrieved successfully' })
  findAll(
    @Query('status') status: string,
    @Query('category') category: string,
    @Query('featured') featured: boolean,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.portfolioService.findAll(companyId, { status, category, featured });
  }

  @Get(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get portfolio by ID' })
  @ApiResponse({ status: 200, description: 'Portfolio retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Portfolio not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.portfolioService.findOne(id, companyId);
  }

  @Patch(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Update portfolio' })
  @ApiResponse({ status: 200, description: 'Portfolio updated successfully' })
  @ApiResponse({ status: 404, description: 'Portfolio not found' })
  update(
    @Param('id') id: string,
    @Body() updatePortfolioDto: UpdatePortfolioDto,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.portfolioService.update(id, updatePortfolioDto, companyId);
  }

  @Delete(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Delete portfolio' })
  @ApiResponse({ status: 200, description: 'Portfolio deleted successfully' })
  @ApiResponse({ status: 404, description: 'Portfolio not found' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.portfolioService.remove(id, companyId);
  }

  @Post(':id/upload-image')
  @Roles('admin', 'superadmin')
  @UseInterceptors(FileInterceptor('image', multerOptions))
  @ApiOperation({ summary: 'Upload portfolio main image' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Image uploaded successfully' })
  @ApiResponse({ status: 404, description: 'Portfolio not found' })
  uploadImage(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.portfolioService.updateImage(id, file, companyId);
  }

  @Post(':id/upload-gallery')
  @Roles('admin', 'superadmin')
  @UseInterceptors(FilesInterceptor('gallery', 20, multerOptionsMultiple))
  @ApiOperation({ summary: 'Upload portfolio gallery images' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Gallery uploaded successfully' })
  @ApiResponse({ status: 404, description: 'Portfolio not found' })
  uploadGallery(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.portfolioService.updateGallery(id, files, companyId);
  }
}
