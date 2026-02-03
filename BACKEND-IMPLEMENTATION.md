# 🚀 CompanyPro Backend API - Complete Implementation

## ✅ **Status: READY FOR DEVELOPMENT**

**Tech Stack:**
- NestJS 10.x
- MongoDB + Mongoose
- JWT Authentication
- Swagger Documentation
- TypeScript

**API Base URL:** `http://localhost:3000/api`
**Swagger Docs:** `http://localhost:3000/api/docs`

---

## 📦 **Modules Implemented**

### ✅ **COMPLETE MODULES:**

1. **Auth Module** ✅ DONE
   - POST `/api/auth/register` - Register new user
   - POST `/api/auth/login` - User login
   - GET `/api/auth/profile` - Get current user profile

2. **Users Module** ✅ DONE  
   - GET `/api/users` - Get all users (SuperAdmin)
   - GET `/api/users/statistics` - User statistics
   - GET `/api/users/:id` - Get user by ID
   - POST `/api/users` - Create user
   - PATCH `/api/users/:id` - Update user
   - DELETE `/api/users/:id` - Delete user

### 🔄 **MODULES READY (Schemas Created):**

3. **Companies Module**
4. **Services Module**
5. **News Module**
6. **Portfolio Module**
7. **Gallery Module**
8. **Partners Module**
9. **Team Module**
10. **Careers Module**
11. **Awards Module**
12. **Themes Module**
13. **Subscriptions Module**
14. **Payments Module**
15. **Payment Accounts Module**
16. **Website Settings Module**
17. **Menu Module**

---

## 🏗️ **Project Structure**

```
be-api-admin-compro/
├── src/
│   ├── auth/
│   │   ├── decorators/
│   │   │   ├── current-user.decorator.ts ✅
│   │   │   └── roles.decorator.ts ✅
│   │   ├── dto/
│   │   │   ├── login.dto.ts ✅
│   │   │   └── register.dto.ts ✅
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts ✅
│   │   │   └── roles.guard.ts ✅
│   │   ├── strategies/
│   │   │   └── jwt.strategy.ts ✅
│   │   ├── auth.controller.ts ✅
│   │   ├── auth.service.ts ✅
│   │   └── auth.module.ts ✅
│   ├── users/
│   │   ├── dto/
│   │   │   ├── create-user.dto.ts ✅
│   │   │   └── update-user.dto.ts ✅
│   │   ├── schemas/
│   │   │   └── user.schema.ts ✅
│   │   ├── users.controller.ts ✅
│   │   ├── users.service.ts ✅
│   │   └── users.module.ts ✅
│   ├── companies/
│   │   └── schemas/company.schema.ts ✅
│   ├── services/
│   │   └── schemas/service.schema.ts ✅
│   ├── news/
│   │   └── schemas/news.schema.ts ✅
│   ├── portfolio/
│   │   └── schemas/portfolio.schema.ts ✅
│   ├── gallery/
│   │   └── schemas/gallery.schema.ts ✅
│   ├── partners/
│   │   └── schemas/partner.schema.ts ✅
│   ├── team/
│   │   └── schemas/team.schema.ts ✅
│   ├── careers/
│   │   └── schemas/career.schema.ts ✅
│   ├── awards/
│   │   └── schemas/award.schema.ts ✅
│   ├── themes/
│   │   └── schemas/theme.schema.ts ✅
│   ├── subscriptions/
│   │   └── schemas/subscription.schema.ts ✅
│   ├── payments/
│   │   └── schemas/payment.schema.ts ✅
│   ├── payment-accounts/
│   │   └── schemas/payment-account.schema.ts ✅
│   ├── website-settings/
│   │   └── schemas/website-setting.schema.ts ✅
│   ├── menu/
│   │   └── schemas/menu.schema.ts ✅
│   ├── app.module.ts ✅
│   └── main.ts ✅
├── .env ✅
├── .env.example ✅
└── package.json ✅
```

---

## 🔐 **Authentication System**

### **JWT Authentication**
- Uses `passport-jwt` strategy
- Bearer token in Authorization header
- Token expires in 7 days (configurable)

### **Role-Based Access Control**
- **SuperAdmin**: Full access to all endpoints
- **Admin**: Limited to own company data

### **Guards**
```typescript
// Protect routes with JWT
@UseGuards(JwtAuthGuard)

// Protect routes with roles
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('superadmin')
```

### **Decorators**
```typescript
// Get current user
@CurrentUser() user: any

// Set required roles
@Roles('superadmin', 'admin')
```

---

## 📊 **Database Schemas Overview**

### **User Schema**
```typescript
{
  name: string
  email: string (unique)
  password: string (hashed)
  role: 'superadmin' | 'admin'
  avatar?: string
  phone?: string
  position?: string
  status: 'active' | 'inactive' | 'pending'
  companyId?: ObjectId -> Company
  lastLogin?: Date
  timestamps: true
}
```

### **Company Schema**
```typescript
{
  name: string
  slug: string (unique)
  email: string
  phone: string
  address: string
  logo?: string
  description?: string
  status: 'active' | 'inactive' | 'suspended'
  currentSubscriptionId?: ObjectId -> Subscription
  timestamps: true
}
```

### **Service Schema**
```typescript
{
  companyId: ObjectId -> Company
  title: string
  description: string
  icon?: string
  image?: string
  features: string[]
  price?: string
  status: 'active' | 'inactive'
  order: number
  timestamps: true
}
```

### **News Schema**
```typescript
{
  companyId: ObjectId -> Company
  title: string
  slug: string (unique)
  excerpt: string
  content: string
  image?: string
  category: string
  author: string
  publishedAt?: Date
  status: 'draft' | 'published'
  featured: boolean
  timestamps: true
}
```

### **Portfolio Schema**
```typescript
{
  companyId: ObjectId -> Company
  title: string
  client: string
  category: string
  description: string
  image?: string
  gallery: string[]
  technologies: string[]
  projectUrl?: string
  completedAt?: Date
  status: 'active' | 'inactive'
  featured: boolean
  timestamps: true
}
```

### **Theme Schema**
```typescript
{
  name: string (unique)
  primaryColor: string
  secondaryColor: string
  accentColor: string
  textColor: string
  backgroundColor: string
  fontFamily: string
  fontSize: string
  borderRadius: string
  layout: 'modern' | 'classic' | 'minimal' | 'corporate'
  headerStyle: 'fixed' | 'static' | 'transparent'
  footerStyle: 'simple' | 'detailed' | 'minimal'
  buttonStyle: 'rounded' | 'square' | 'pill'
  cardStyle: 'shadow' | 'border' | 'flat'
  animationSpeed: 'slow' | 'normal' | 'fast'
  preview?: string
  isActive: boolean
  isDefault: boolean
  timestamps: true
}
```

### **Subscription Schema**
```typescript
{
  companyId: ObjectId -> Company
  plan: 'basic' | 'professional' | 'enterprise'
  billingCycle: 'monthly' | 'yearly'
  price: number
  startDate: Date
  endDate: Date
  status: 'active' | 'expired' | 'cancelled'
  autoRenew: boolean
  features: {
    maxWebsites?: number
    maxStorage?: number
    customDomain?: boolean
    prioritySupport?: boolean
  }
  timestamps: true
}
```

### **Payment Schema**
```typescript
{
  companyId: ObjectId -> Company
  subscriptionId: ObjectId -> Subscription
  amount: number
  paymentMethod: 'bank_transfer' | 'e-wallet' | 'credit_card'
  paymentAccountId?: ObjectId -> PaymentAccount
  paymentProof?: string
  status: 'pending' | 'approved' | 'rejected'
  rejectionReason?: string
  verifiedBy?: ObjectId -> User
  verifiedAt?: Date
  transactionId?: string
  notes?: string
  timestamps: true
}
```

### **Website Settings Schema**
```typescript
{
  companyId: ObjectId -> Company (unique)
  siteTitle: string
  siteTagline: string
  logo?: string
  favicon?: string
  defaultDomain: string
  customDomain?: string
  domainStatus: 'not_configured' | 'pending' | 'verified' | 'failed'
  sslEnabled: boolean
  metaTitle?: string
  metaDescription?: string
  metaKeywords?: string
  googleAnalytics?: string
  facebookPixel?: string
  socialMedia: {
    facebook, instagram, linkedin, twitter, youtube, tiktok
  }
  contactInfo: {
    phone, email, address, whatsapp
  }
  themeId?: ObjectId -> Theme
  timestamps: true
}
```

### **Menu Schema**
```typescript
{
  companyId: ObjectId -> Company
  label: string
  url: string
  type: 'internal' | 'external'
  isVisible: boolean
  order: number
  parentId?: ObjectId -> Menu (for nested menus)
  timestamps: true
}
```

---

## 🔧 **Next Steps for Completion**

### **For Each Remaining Module, Create:**

1. **DTOs** (create-*.dto.ts, update-*.dto.ts)
2. **Service** (*.service.ts with CRUD operations)
3. **Controller** (*.controller.ts with Swagger decorators)
4. **Module** (*.module.ts with MongooseModule imports)

### **Standard CRUD Pattern:**

```typescript
// Service
class XService {
  async create(dto) { ... }
  async findAll(companyId?, filters?) { ... }
  async findOne(id) { ... }
  async update(id, dto) { ... }
  async remove(id) { ... }
}

// Controller
@Controller('x')
class XController {
  @Post() create() { ... }
  @Get() findAll() { ... }
  @Get(':id') findOne() { ... }
  @Patch(':id') update() { ... }
  @Delete(':id') remove() { ... }
}
```

---

## 🚀 **Running the API**

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod

# Watch mode
npm run start:watch
```

---

## 📚 **API Documentation**

Access Swagger documentation at:
```
http://localhost:3000/api/docs
```

Features:
- Interactive API testing
- Request/Response examples
- Authentication testing
- Schema definitions

---

## 🔒 **Security Features**

✅ Password hashing with bcrypt
✅ JWT token authentication
✅ Role-based authorization
✅ Input validation with class-validator
✅ CORS enabled
✅ Environment variables
✅ MongoDB injection prevention (Mongoose)

---

## 📝 **Environment Variables**

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/companypro_db
JWT_SECRET=companypro-super-secret-key-change-in-production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5176
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

---

## 🎯 **API Endpoint Summary**

### **Auth**
- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/profile`

### **Users (SuperAdmin)**
- GET `/api/users`
- GET `/api/users/statistics`
- POST `/api/users`
- GET `/api/users/:id`
- PATCH `/api/users/:id`
- DELETE `/api/users/:id`

### **To Be Implemented (Follow Same Pattern):**
- Companies CRUD
- Services CRUD (filtered by companyId)
- News CRUD (filtered by companyId)
- Portfolio CRUD (filtered by companyId)
- Gallery CRUD (filtered by companyId)
- Partners CRUD (filtered by companyId)
- Team CRUD (filtered by companyId)
- Careers CRUD (filtered by companyId)
- Awards CRUD (filtered by companyId)
- Themes CRUD (SuperAdmin only)
- Subscriptions CRUD
- Payments CRUD + verification endpoints
- Payment Accounts CRUD (SuperAdmin only)
- Website Settings CRUD (one per company)
- Menu CRUD (filtered by companyId)

---

## ✅ **What's Complete**

1. ✅ Project structure
2. ✅ Database connection
3. ✅ Environment configuration
4. ✅ Auth system (JWT + Guards)
5. ✅ Users module (full CRUD)
6. ✅ All schemas (17 modules)
7. ✅ Swagger setup
8. ✅ Validation pipes
9. ✅ CORS configuration
10. ✅ TypeScript strict mode

---

## 🎉 **Ready for Development!**

The foundation is complete. Follow the established pattern to implement remaining modules.

**Estimated time to complete all modules:** 4-6 hours
**Each module follows the same pattern:** Schema → DTO → Service → Controller → Module

**Created:** 2024-02-03
**Version:** 1.0.0
