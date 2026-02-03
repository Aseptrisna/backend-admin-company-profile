import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { AwardsService } from './awards.service';
import { CreateAwardDto } from './dto/create-award.dto';
import { UpdateAwardDto } from './dto/update-award.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { multerOptions } from '../file-upload/multer.config';

@ApiTags('Awards')
@Controller('awards')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AwardsController {
  constructor(private readonly awardsService: AwardsService) {}

  @Post()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Create award' })
  @ApiResponse({ status: 201, description: 'Award created successfully' })
  create(@Body() createAwardDto: CreateAwardDto, @CurrentUser() user: any) {
    return this.awardsService.create(createAwardDto, user.companyId);
  }

  @Get()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get all awards' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'inactive'] })
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Awards retrieved successfully' })
  findAll(
    @Query('status') status: string,
    @Query('year') year: number,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.awardsService.findAll(companyId, { status, year });
  }

  @Get(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get award by ID' })
  @ApiResponse({ status: 200, description: 'Award retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Award not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.awardsService.findOne(id, companyId);
  }

  @Patch(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Update award' })
  @ApiResponse({ status: 200, description: 'Award updated successfully' })
  @ApiResponse({ status: 404, description: 'Award not found' })
  update(
    @Param('id') id: string,
    @Body() updateAwardDto: UpdateAwardDto,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.awardsService.update(id, updateAwardDto, companyId);
  }

  @Post(':id/upload-image')
  @Roles('admin', 'superadmin')
  @UseInterceptors(FileInterceptor('image', multerOptions))
  @ApiOperation({ summary: 'Upload award image' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Image uploaded successfully' })
  @ApiResponse({ status: 404, description: 'Award not found' })
  uploadImage(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.awardsService.updateImage(id, file, companyId);
  }

  @Delete(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Delete award' })
  @ApiResponse({ status: 200, description: 'Award deleted successfully' })
  @ApiResponse({ status: 404, description: 'Award not found' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.awardsService.remove(id, companyId);
  }
}
