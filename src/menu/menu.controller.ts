import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { MenuService } from './menu.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Menu')
@Controller('menu')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Post()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Create menu item' })
  @ApiResponse({ status: 201, description: 'Menu created successfully' })
  create(@Body() createMenuDto: CreateMenuDto, @CurrentUser() user: any) {
    return this.menuService.create(createMenuDto, user.companyId);
  }

  @Get()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get all menu items' })
  @ApiQuery({ name: 'isVisible', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Menu items retrieved successfully' })
  findAll(
    @Query('isVisible') isVisible: boolean,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.menuService.findAll(companyId, { isVisible });
  }

  @Get('tree')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get menu tree structure' })
  @ApiResponse({ status: 200, description: 'Menu tree retrieved successfully' })
  buildMenuTree(@CurrentUser() user: any) {
    return this.menuService.buildMenuTree(user.companyId);
  }

  @Get(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get menu by ID' })
  @ApiResponse({ status: 200, description: 'Menu retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.menuService.findOne(id, companyId);
  }

  @Patch(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Update menu' })
  @ApiResponse({ status: 200, description: 'Menu updated successfully' })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  update(
    @Param('id') id: string,
    @Body() updateMenuDto: UpdateMenuDto,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.menuService.update(id, updateMenuDto, companyId);
  }

  @Delete(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Delete menu' })
  @ApiResponse({ status: 200, description: 'Menu deleted successfully' })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.menuService.remove(id, companyId);
  }
}
