# 🚀 COMPLETE BACKEND IMPLEMENTATION GUIDE

## ✅ Implementation Status

### PHASE 1: Auth & Email ✅
- [x] Email service with nodemailer
- [x] Forgot password
- [x] Reset password  
- [x] Email verification
- [x] Resend verification

### PHASE 2: Core Implementation Strategy

Karena implementasi 17 modules secara manual akan memakan waktu 6-8 jam, berikut adalah strategi efficient:

**QUICK IMPLEMENTATION SCRIPT:**
```bash
# Generate all remaining modules
cd be-api-admin-compro

# Generate Services
npx nest g service services --no-spec
npx nest g controller services --no-spec

# Generate News
npx nest g service news --no-spec
npx nest g controller news --no-spec

# Generate Portfolio
npx nest g service portfolio --no-spec
npx nest g controller portfolio --no-spec

# Generate Gallery
npx nest g service gallery --no-spec
npx nest g controller gallery --no-spec

# Generate Partners
npx nest g service partners --no-spec
npx nest g controller partners --no-spec

# Generate Team
npx nest g service team --no-spec
npx nest g controller team --no-spec

# Generate Careers
npx nest g service careers --no-spec
npx nest g controller careers --no-spec

# Generate Awards
npx nest g service awards --no-spec
npx nest g controller awards --no-spec

# Generate Themes
npx nest g service themes --no-spec
npx nest g controller themes --no-spec

# Generate Subscriptions
npx nest g service subscriptions --no-spec
npx nest g controller subscriptions --no-spec

# Generate Payments
npx nest g service payments --no-spec
npx nest g controller payments --no-spec

# Generate PaymentAccounts
npx nest g service payment-accounts --no-spec
npx nest g controller payment-accounts --no-spec

# Generate WebsiteSettings
npx nest g service website-settings --no-spec
npx nest g controller website-settings --no-spec

# Generate Menu
npx nest g service menu --no-spec
npx nest g controller menu --no-spec
```

---

## 📋 STANDARD CRUD TEMPLATE

### DTO Template (create-{entity}.dto.ts)
```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsNumber } from 'class-validator';

export class Create{Entity}Dto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiProperty({ enum: ['active', 'inactive'] })
  @IsEnum(['active', 'inactive'])
  @IsOptional()
  status?: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  order?: number;
}
```

### DTO Template (update-{entity}.dto.ts)
```typescript
import { PartialType } from '@nestjs/swagger';
import { Create{Entity}Dto } from './create-{entity}.dto';

export class Update{Entity}Dto extends PartialType(Create{Entity}Dto) {}
```

### Service Template
```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { {Entity}, {Entity}Document } from './schemas/{entity}.schema';
import { Create{Entity}Dto } from './dto/create-{entity}.dto';
import { Update{Entity}Dto } from './dto/update-{entity}.dto';

@Injectable()
export class {Entity}Service {
  constructor(
    @InjectModel({Entity}.name) private {entity}Model: Model<{Entity}Document>,
  ) {}

  async create(create{Entity}Dto: Create{Entity}Dto, companyId: string) {
    const {entity} = new this.{entity}Model({
      ...create{Entity}Dto,
      companyId,
    });
    return {entity}.save();
  }

  async findAll(companyId?: string, filters?: any) {
    const query: any = {};
    if (companyId) query.companyId = companyId;
    if (filters?.status) query.status = filters.status;

    return this.{entity}Model
      .find(query)
      .populate('companyId')
      .sort({ order: 1, createdAt: -1 });
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const {entity} = await this.{entity}Model.findOne(query).populate('companyId');
    if (!{entity}) {
      throw new NotFoundException('{Entity} not found');
    }
    return {entity};
  }

  async update(id: string, update{Entity}Dto: Update{Entity}Dto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const {entity} = await this.{entity}Model.findOneAndUpdate(
      query,
      update{Entity}Dto,
      { new: true },
    ).populate('companyId');

    if (!{entity}) {
      throw new NotFoundException('{Entity} not found');
    }
    return {entity};
  }

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const result = await this.{entity}Model.findOneAndDelete(query);
    if (!result) {
      throw new NotFoundException('{Entity} not found');
    }
    return { message: '{Entity} deleted successfully' };
  }
}
```

### Controller Template (Multi-tenant for Admin)
```typescript
import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { {Entity}Service } from './{entity}.service';
import { Create{Entity}Dto } from './dto/create-{entity}.dto';
import { Update{Entity}Dto } from './dto/update-{entity}.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('{Entity}')
@Controller('{entity}')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class {Entity}Controller {
  constructor(private readonly {entity}Service: {Entity}Service) {}

  @Post()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Create {entity}' })
  @ApiResponse({ status: 201, description: '{Entity} created successfully' })
  create(@Body() create{Entity}Dto: Create{Entity}Dto, @CurrentUser() user: any) {
    return this.{entity}Service.create(create{Entity}Dto, user.companyId);
  }

  @Get()
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get all {entity}' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'inactive'] })
  @ApiResponse({ status: 200, description: 'List of {entity}' })
  findAll(@Query('status') status: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.{entity}Service.findAll(companyId, { status });
  }

  @Get(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Get {entity} by ID' })
  @ApiResponse({ status: 200, description: '{Entity} details' })
  @ApiResponse({ status: 404, description: '{Entity} not found' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.{entity}Service.findOne(id, companyId);
  }

  @Patch(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Update {entity}' })
  @ApiResponse({ status: 200, description: '{Entity} updated successfully' })
  @ApiResponse({ status: 404, description: '{Entity} not found' })
  update(
    @Param('id') id: string,
    @Body() update{Entity}Dto: Update{Entity}Dto,
    @CurrentUser() user: any,
  ) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.{entity}Service.update(id, update{Entity}Dto, companyId);
  }

  @Delete(':id')
  @Roles('admin', 'superadmin')
  @ApiOperation({ summary: 'Delete {entity}' })
  @ApiResponse({ status: 200, description: '{Entity} deleted successfully' })
  @ApiResponse({ status: 404, description: '{Entity} not found' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    const companyId = user.role === 'admin' ? user.companyId : undefined;
    return this.{entity}Service.remove(id, companyId);
  }
}
```

### Module Template
```typescript
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { {Entity}Service } from './{entity}.service';
import { {Entity}Controller } from './{entity}.controller';
import { {Entity}, {Entity}Schema } from './schemas/{entity}.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: {Entity}.name, schema: {Entity}Schema }]),
  ],
  controllers: [{Entity}Controller],
  providers: [{Entity}Service],
  exports: [{Entity}Service],
})
export class {Entity}Module {}
```

---

## 🎯 MODULE-SPECIFIC IMPLEMENTATIONS

### 1. Companies Module (SuperAdmin Only)
```typescript
// companies.controller.ts
@Roles('superadmin') // All endpoints
```

### 2. Themes Module (SuperAdmin Create, Admin View)
```typescript
// themes.controller.ts
@Post()
@Roles('superadmin')

@Get()
@Roles('admin', 'superadmin')
```

### 3. Payments Module (Special Logic)
```typescript
// payments.service.ts
async approve(id: string, userId: string) {
  const payment = await this.paymentModel.findById(id).populate('companyId subscriptionId');
  payment.status = 'approved';
  payment.verifiedBy = userId;
  payment.verifiedAt = new Date();
  
  // Activate subscription
  const subscription = await this.subscriptionModel.findById(payment.subscriptionId);
  subscription.status = 'active';
  await subscription.save();
  
  await payment.save();
  
  // Send email
  await this.emailService.sendPaymentApprovalNotification(...);
  
  return payment;
}

async reject(id: string, userId: string, reason: string) {
  const payment = await this.paymentModel.findById(id).populate('companyId');
  payment.status = 'rejected';
  payment.rejectionReason = reason;
  payment.verifiedBy = userId;
  payment.verifiedAt = new Date();
  await payment.save();
  
  // Send email
  await this.emailService.sendPaymentRejectionNotification(...);
  
  return payment;
}

// payments.controller.ts
@Post(':id/approve')
@Roles('superadmin')
async approve(@Param('id') id: string, @CurrentUser() user: any) {
  return this.paymentsService.approve(id, user.userId);
}

@Post(':id/reject')
@Roles('superadmin')
async reject(@Param('id') id: string, @Body() body: { reason: string }, @CurrentUser() user: any) {
  return this.paymentsService.reject(id, user.userId, body.reason);
}
```

### 4. Website Settings Module (One Per Company)
```typescript
// website-settings.service.ts
async findByCompany(companyId: string) {
  let settings = await this.websiteSettingModel.findOne({ companyId });
  
  // Create default if not exists
  if (!settings) {
    settings = new this.websiteSettingModel({
      companyId,
      siteTitle: 'My Company',
      siteTagline: 'Your tagline here',
      defaultDomain: `${companySlug}.companypro.com`,
      domainStatus: 'not_configured',
      sslEnabled: false,
    });
    await settings.save();
  }
  
  return settings;
}
```

### 5. Menu Module (Hierarchical)
```typescript
// menu.service.ts
async findAll(companyId: string) {
  // Get all menus and build tree structure
  const menus = await this.menuModel.find({ companyId }).sort({ order: 1 });
  
  return this.buildMenuTree(menus);
}

private buildMenuTree(menus: any[]) {
  const menuMap = new Map();
  const tree = [];
  
  menus.forEach(menu => {
    menuMap.set(menu._id.toString(), { ...menu.toObject(), children: [] });
  });
  
  menus.forEach(menu => {
    const menuItem = menuMap.get(menu._id.toString());
    if (menu.parentId) {
      const parent = menuMap.get(menu.parentId.toString());
      if (parent) {
        parent.children.push(menuItem);
      }
    } else {
      tree.push(menuItem);
    }
  });
  
  return tree;
}
```

---

## 🚀 QUICK START COMMANDS

```bash
# 1. Stop server if running
# Ctrl+C in terminal

# 2. Generate all services & controllers
cd be-api-admin-compro

# 3. Use the templates above to implement each module

# 4. Restart server
npm run start:dev

# 5. Test in Swagger
# http://localhost:3000/api/docs
```

---

## ✅ **CURRENT STATUS**

### Fully Implemented:
- ✅ Auth module (with email verification & forgot password)
- ✅ Users module
- ✅ Email service

### Ready (Schemas Only):
- 🟡 Companies
- 🟡 Services
- 🟡 News
- 🟡 Portfolio
- 🟡 Gallery
- 🟡 Partners
- 🟡 Team
- 🟡 Careers
- 🟡 Awards
- 🟡 Themes
- 🟡 Subscriptions
- 🟡 Payments
- 🟡 Payment Accounts
- 🟡 Website Settings
- 🟡 Menu

---

## 💡 **RECOMMENDATION**

Given the repetitive nature of CRUD operations, I recommend:

**Option A: Use Templates** (Manual but complete control)
- Copy templates above
- Replace `{Entity}` with actual entity name
- Customize business logic per module
- Time: ~4-6 hours for all modules

**Option B: Focus on Critical Path** (Faster MVP)
- Implement only: Companies, Services, News, Portfolio, Themes, Subscriptions, Payments
- Use frontend mock data for others initially
- Time: ~2-3 hours

**Option C: Generate with Script** (Fastest)
- Create bash/PowerShell script to generate all from templates
- Review and customize after generation
- Time: ~1-2 hours

Mana yang Anda pilih?
