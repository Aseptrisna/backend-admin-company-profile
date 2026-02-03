import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { WebsiteSettingsService } from './website-settings.service';
import { CreateWebsiteSettingDto } from './dto/create-website-setting.dto';
import { UpdateWebsiteSettingDto } from './dto/update-website-setting.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { multerOptions } from '../file-upload/multer.config';

@ApiTags('Website Settings')
@Controller('website-settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class WebsiteSettingsController {
  constructor(private readonly websiteSettingsService: WebsiteSettingsService) {}

  @Post()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Create website setting' })
  @ApiResponse({ status: 201, description: 'Website setting created successfully' })
  create(@Body() createWebsiteSettingDto: CreateWebsiteSettingDto, @CurrentUser() user: any) {
    return this.websiteSettingsService.create(createWebsiteSettingDto, user.companyId);
  }

  @Get()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get all website settings' })
  @ApiResponse({ status: 200, description: 'Website settings retrieved successfully' })
  findAll(@CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.websiteSettingsService.findAll(companyId);
  }

  @Get('my-settings')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get website settings for current company (auto-creates if not exists)' })
  @ApiResponse({ status: 200, description: 'Website settings retrieved successfully' })
  findByCompany(@CurrentUser() user: any) {
    return this.websiteSettingsService.findByCompany(user.companyId);
  }

  @Get(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get website setting by ID' })
  @ApiResponse({ status: 200, description: 'Website setting retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Website setting not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.websiteSettingsService.findOne(id, companyId);
  }

  @Patch(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Update website setting' })
  @ApiResponse({ status: 200, description: 'Website setting updated successfully' })
  @ApiResponse({ status: 404, description: 'Website setting not found' })
  update(
    @Param('id') id: string,
    @Body() updateWebsiteSettingDto: UpdateWebsiteSettingDto,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.websiteSettingsService.update(id, updateWebsiteSettingDto, companyId);
  }

  @Post(':id/upload-logo')
  @Roles('admin', 'superadmin')
  @UseInterceptors(FileInterceptor('logo', multerOptions))
  @ApiOperation({ summary: 'Upload website logo' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Logo uploaded successfully' })
  @ApiResponse({ status: 404, description: 'Website setting not found' })
  uploadLogo(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.websiteSettingsService.updateLogo(id, file, companyId);
  }

  @Post(':id/upload-favicon')
  @Roles('admin', 'superadmin')
  @UseInterceptors(FileInterceptor('favicon', multerOptions))
  @ApiOperation({ summary: 'Upload website favicon' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Favicon uploaded successfully' })
  @ApiResponse({ status: 404, description: 'Website setting not found' })
  uploadFavicon(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.websiteSettingsService.updateFavicon(id, file, companyId);
  }

  @Delete(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Delete website setting' })
  @ApiResponse({ status: 200, description: 'Website setting deleted successfully' })
  @ApiResponse({ status: 404, description: 'Website setting not found' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.websiteSettingsService.remove(id, companyId);
  }
}
