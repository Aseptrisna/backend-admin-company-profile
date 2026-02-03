import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { GalleryService } from './gallery.service';
import { CreateGalleryDto } from './dto/create-gallery.dto';
import { UpdateGalleryDto } from './dto/update-gallery.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { multerOptions } from '../file-upload/multer.config';

@ApiTags('Gallery')
@Controller('gallery')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class GalleryController {
  constructor(private readonly galleryService: GalleryService) {}

  @Post()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Create gallery item' })
  @ApiResponse({ status: 201, description: 'Gallery created successfully' })
  create(@Body() createGalleryDto: CreateGalleryDto, @CurrentUser() user: any) {
    return this.galleryService.create(createGalleryDto, user.companyId);
  }

  @Get()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get all gallery items' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'inactive'] })
  @ApiQuery({ name: 'category', required: false })
  @ApiResponse({ status: 200, description: 'Gallery retrieved successfully' })
  findAll(
    @Query('status') status: string,
    @Query('category') category: string,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.galleryService.findAll(companyId, { status, category });
  }

  @Get(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get gallery by ID' })
  @ApiResponse({ status: 200, description: 'Gallery retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Gallery not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.galleryService.findOne(id, companyId);
  }

  @Patch(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Update gallery' })
  @ApiResponse({ status: 200, description: 'Gallery updated successfully' })
  @ApiResponse({ status: 404, description: 'Gallery not found' })
  update(
    @Param('id') id: string,
    @Body() updateGalleryDto: UpdateGalleryDto,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.galleryService.update(id, updateGalleryDto, companyId);
  }

  @Post(':id/upload-image')
  @Roles('admin', 'superadmin')
  @UseInterceptors(FileInterceptor('image', multerOptions))
  @ApiOperation({ summary: 'Upload gallery image' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Image uploaded successfully' })
  @ApiResponse({ status: 404, description: 'Gallery not found' })
  uploadImage(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.galleryService.updateImage(id, file, companyId);
  }

  @Delete(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Delete gallery' })
  @ApiResponse({ status: 200, description: 'Gallery deleted successfully' })
  @ApiResponse({ status: 404, description: 'Gallery not found' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.galleryService.remove(id, companyId);
  }
}
