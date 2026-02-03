import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ThemesService } from './themes.service';
import { CreateThemeDto } from './dto/create-theme.dto';
import { UpdateThemeDto } from './dto/update-theme.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Themes')
@Controller('themes')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ThemesController {
  constructor(private readonly themesService: ThemesService) {}

  @Post()
  @Roles('superadmin')
  @ApiOperation({ summary: 'Create theme (SuperAdmin only)' })
  @ApiResponse({ status: 201, description: 'Theme created successfully' })
  create(@Body() createThemeDto: CreateThemeDto) {
    return this.themesService.create(createThemeDto);
  }

  @Get()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get all themes' })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Themes retrieved successfully' })
  findAll(@Query('isActive') isActive: boolean) {
    return this.themesService.findAll({ isActive });
  }

  @Get('default')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get default theme' })
  @ApiResponse({ status: 200, description: 'Default theme retrieved successfully' })
  findDefault() {
    return this.themesService.findDefault();
  }

  @Get(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get theme by ID' })
  @ApiResponse({ status: 200, description: 'Theme retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Theme not found' })
  findOne(@Param('id') id: string) {
    return this.themesService.findOne(id);
  }

  @Patch(':id')
  @Roles('superadmin')
  @ApiOperation({ summary: 'Update theme (SuperAdmin only)' })
  @ApiResponse({ status: 200, description: 'Theme updated successfully' })
  @ApiResponse({ status: 404, description: 'Theme not found' })
  update(@Param('id') id: string, @Body() updateThemeDto: UpdateThemeDto) {
    return this.themesService.update(id, updateThemeDto);
  }

  @Delete(':id')
  @Roles('superadmin')
  @ApiOperation({ summary: 'Delete theme (SuperAdmin only)' })
  @ApiResponse({ status: 200, description: 'Theme deleted successfully' })
  @ApiResponse({ status: 404, description: 'Theme not found' })
  remove(@Param('id') id: string) {
    return this.themesService.remove(id);
  }
}
