import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CareersService } from './careers.service';
import { CreateCareerDto } from './dto/create-career.dto';
import { UpdateCareerDto } from './dto/update-career.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Careers')
@Controller('careers')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CareersController {
  constructor(private readonly careersService: CareersService) {}

  @Post()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Create career posting' })
  @ApiResponse({ status: 201, description: 'Career created successfully' })
  create(@Body() createCareerDto: CreateCareerDto, @CurrentUser() user: any) {
    return this.careersService.create(createCareerDto, user.companyId);
  }

  @Get()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get all career postings' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'inactive', 'closed'] })
  @ApiQuery({ name: 'type', required: false, enum: ['full-time', 'part-time', 'contract', 'internship'] })
  @ApiQuery({ name: 'department', required: false })
  @ApiResponse({ status: 200, description: 'Careers retrieved successfully' })
  findAll(
    @Query('status') status: string,
    @Query('type') type: string,
    @Query('department') department: string,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.careersService.findAll(companyId, { status, type, department });
  }

  @Get(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get career by ID' })
  @ApiResponse({ status: 200, description: 'Career retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Career not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.careersService.findOne(id, companyId);
  }

  @Patch(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Update career' })
  @ApiResponse({ status: 200, description: 'Career updated successfully' })
  @ApiResponse({ status: 404, description: 'Career not found' })
  update(
    @Param('id') id: string,
    @Body() updateCareerDto: UpdateCareerDto,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.careersService.update(id, updateCareerDto, companyId);
  }

  @Delete(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Delete career' })
  @ApiResponse({ status: 200, description: 'Career deleted successfully' })
  @ApiResponse({ status: 404, description: 'Career not found' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.careersService.remove(id, companyId);
  }
}
