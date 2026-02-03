import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Subscriptions')
@Controller('subscriptions')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Create subscription' })
  @ApiResponse({ status: 201, description: 'Subscription created successfully' })
  create(@Body() createSubscriptionDto: CreateSubscriptionDto, @CurrentUser() user: any) {
    return this.subscriptionsService.create(createSubscriptionDto, user.companyId);
  }

  @Get()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get all subscriptions' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'expired', 'cancelled'] })
  @ApiQuery({ name: 'plan', required: false, enum: ['basic', 'professional', 'enterprise'] })
  @ApiResponse({ status: 200, description: 'Subscriptions retrieved successfully' })
  findAll(
    @Query('status') status: string,
    @Query('plan') plan: string,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.subscriptionsService.findAll(companyId, { status, plan });
  }

  @Get('active')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get active subscription for current company' })
  @ApiResponse({ status: 200, description: 'Active subscription retrieved successfully' })
  findActive(@CurrentUser() user: any) {
    return this.subscriptionsService.findActiveByCompany(user.companyId);
  }

  @Get(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get subscription by ID' })
  @ApiResponse({ status: 200, description: 'Subscription retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Subscription not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.subscriptionsService.findOne(id, companyId);
  }

  @Patch(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Update subscription' })
  @ApiResponse({ status: 200, description: 'Subscription updated successfully' })
  @ApiResponse({ status: 404, description: 'Subscription not found' })
  update(
    @Param('id') id: string,
    @Body() updateSubscriptionDto: UpdateSubscriptionDto,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.subscriptionsService.update(id, updateSubscriptionDto, companyId);
  }

  @Delete(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Delete subscription' })
  @ApiResponse({ status: 200, description: 'Subscription deleted successfully' })
  @ApiResponse({ status: 404, description: 'Subscription not found' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.subscriptionsService.remove(id, companyId);
  }
}
