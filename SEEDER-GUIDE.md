# 🌱 Database Seeder Guide

Complete guide for using the database seeder system in the NestJS Company Profile API.

## 📋 Table of Contents
- [Overview](#overview)
- [How to Run](#how-to-run)
- [What Data is Created](#what-data-is-created)
- [Login Credentials](#login-credentials)
- [Detailed Data Summary](#detailed-data-summary)

## Overview

The database seeder system automatically populates your MongoDB database with realistic dummy data for all 16 models. This is useful for:
- Development and testing
- Demo presentations
- Quick project setup
- Understanding data relationships

## How to Run

### Prerequisites
1. Ensure MongoDB is running and accessible
2. Configure your `.env` file with correct MongoDB connection string
3. Install all dependencies: `npm install`

### Running the Seeder

```bash
npm run seed
```

The seeder will:
1. ✅ Clear all existing data from all collections
2. ✅ Create data in the correct order (respecting dependencies)
3. ✅ Display progress for each step
4. ✅ Show login credentials at the end

### Expected Output

```
🚀 Initializing database seeder...

🗑️  Clearing all collections...
✓ All collections cleared

🎨 Seeding themes...
✓ Created 4 themes

💳 Seeding payment accounts...
✓ Created 4 payment accounts

🏢 Seeding companies...
✓ Created 3 companies

... (more steps)

✅ Seeding completed successfully!
```

## What Data is Created

### Summary
- **4 Themes** - Different design themes for websites
- **4 Payment Accounts** - Bank and e-wallet payment options
- **3 Companies** - Complete company profiles
- **4 Users** - 1 superadmin + 3 company admins
- **3 Subscriptions** - One per company (basic, professional, enterprise)
- **9 Payments** - 3 payments per company
- **3 Website Settings** - One per company
- **18 Menu Items** - 6 menu items per company
- **15 Services** - 5 services per company
- **18 News Articles** - 6 articles per company
- **12 Portfolio Items** - 4 projects per company
- **24 Gallery Images** - 8 images per company
- **18 Partners** - 6 partners per company
- **15 Team Members** - 5 members per company
- **9 Career Openings** - 3 jobs per company
- **12 Awards** - 4 awards per company

**Total: 167 records across 16 collections**

## Login Credentials

### Super Admin
Access to all companies and system-wide features.

```
Email: superadmin@admin.com
Password: password123
Role: superadmin
```

### Company Admins

#### PT Teknologi Maju Indonesia
```
Email: admin@teknologimaju.co.id
Password: password123
Role: admin
Company: teknologi-maju
```

#### CV Kreatif Digital Solution
```
Email: admin@kreatifdigital.com
Password: password123
Role: admin
Company: kreatif-digital
```

#### PT Solusi Bisnis Profesional
```
Email: admin@solusibisnis.co.id
Password: password123
Role: admin
Company: solusi-bisnis
```

## Detailed Data Summary

### 🎨 Themes (4 items)

1. **Modern Blue** (Default)
   - Primary: #2563eb (Blue)
   - Layout: Modern
   - Style: Fixed header, Rounded buttons, Shadow cards

2. **Corporate Red**
   - Primary: #dc2626 (Red)
   - Layout: Corporate
   - Style: Static header, Square buttons, Border cards

3. **Creative Purple**
   - Primary: #9333ea (Purple)
   - Layout: Modern
   - Style: Transparent header, Pill buttons, Shadow cards

4. **Tech Green**
   - Primary: #059669 (Green)
   - Layout: Minimal
   - Style: Fixed header, Rounded buttons, Flat cards

### 💳 Payment Accounts (4 items)

1. **BCA** (Default)
   - Type: Bank Transfer
   - Account: 1234567890
   - Name: PT Logic Frame Indonesia

2. **Mandiri**
   - Type: Bank Transfer
   - Account: 9876543210
   - Name: PT Logic Frame Indonesia

3. **GoPay**
   - Type: E-Wallet
   - Account: 081234567890

4. **OVO**
   - Type: E-Wallet
   - Account: 081234567890

### 🏢 Companies (3 items)

1. **PT Teknologi Maju Indonesia**
   - Slug: teknologi-maju
   - Location: Jakarta
   - Focus: IT solutions and digital transformation
   - Domain: teknologi-maju.logicframe.id

2. **CV Kreatif Digital Solution**
   - Slug: kreatif-digital
   - Location: Bandung
   - Focus: Creative agency for SMEs and startups
   - Domain: kreatif-digital.logicframe.id

3. **PT Solusi Bisnis Profesional**
   - Slug: solusi-bisnis
   - Location: Surabaya
   - Focus: Business and IT consulting
   - Domain: solusi-bisnis.logicframe.id (+ custom domain verified)

### 📋 Subscriptions (3 items)

1. **PT Teknologi Maju** - Basic Plan
   - Price: Rp 500,000/month
   - Features: 1 website, 1GB storage
   - Status: Active

2. **CV Kreatif Digital** - Professional Plan
   - Price: Rp 10,000,000/year
   - Features: 5 websites, 10GB storage, custom domain
   - Status: Active

3. **PT Solusi Bisnis** - Enterprise Plan
   - Price: Rp 25,000,000/year
   - Features: Unlimited websites, 100GB storage, priority support
   - Status: Active

### 💰 Payments (9 items)

Each company has 3 payments:
- 2 approved payments (verified by superadmin)
- 1 pending payment (waiting verification)

### ⚙️ Website Settings (3 items)

Each company has:
- Site title and tagline
- Logo and favicon
- Domain configuration
- SEO meta tags
- Social media links
- Contact information
- Assigned theme

### 🔗 Menu Items (18 items)

Each company has 6 menu items:
1. Beranda (/)
2. Tentang Kami (/about)
3. Layanan (/services)
4. Portfolio (/portfolio)
5. Berita (/news)
6. Kontak (/contact)

### 🛠️ Services (15 items)

Each company offers 5 services:
1. **Pembuatan Website** - Rp 5,000,000+
2. **Aplikasi Mobile** - Rp 15,000,000+
3. **Digital Marketing** - Rp 3,000,000/month
4. **Branding & Design** - Rp 7,000,000+
5. **Konsultasi IT** - Rp 2,000,000/session

### 📰 News Articles (18 items)

Each company has 6 articles covering:
- Product launches
- Technology trends
- Digital marketing strategies
- Security best practices
- Business transformation guides

Categories: Product Launch, Tutorial, Technology, Marketing, Security, Business

### 💼 Portfolio Projects (12 items)

Each company has 4 portfolio items:
1. **E-Commerce Platform** - Fashion retail solution
2. **Mobile Banking App** - Digital banking features
3. **Company Profile Website** - Property showcase
4. **Learning Management System** - Educational platform

Technologies: React, Node.js, MongoDB, AWS, Next.js, Laravel, etc.

### 🖼️ Gallery Images (24 items)

Each company has 8 gallery images:
1. Team development meetings
2. Workshops and training
3. Office spaces
4. Team building activities
5. Project launches
6. Tech meetups
7. Award ceremonies
8. Client visits

Categories: Office, Event, Achievement, Meeting

### 🤝 Partners (18 items)

Each company has 6 technology partners:
1. Google Cloud Platform
2. Microsoft Azure
3. Amazon Web Services
4. Stripe
5. MongoDB
6. Vercel

### 👥 Team Members (15 items)

Each company has 5 team members:
1. **Budi Santoso** - Chief Executive Officer
2. **Siti Nurhaliza** - Chief Technology Officer
3. **Ahmad Hidayat** - Head of Product
4. **Dewi Lestari** - Head of Design
5. **Rizky Pratama** - Head of Marketing

Each member has:
- Bio and contact information
- Social media profiles (LinkedIn, Twitter)
- Profile photo

### 💼 Career Openings (9 items)

Each company has 3 active job positions:
1. **Senior Full Stack Developer**
   - Department: Engineering
   - Type: Full-time
   - Location: Jakarta/Remote
   - Salary: Rp 15-25 million

2. **UI/UX Designer**
   - Department: Design
   - Type: Full-time
   - Location: Bandung/Hybrid
   - Salary: Rp 8-15 million

3. **Digital Marketing Specialist**
   - Department: Marketing
   - Type: Full-time
   - Location: Surabaya/Hybrid
   - Salary: Rp 6-12 million

### 🏆 Awards (12 items)

Each company has 4 awards:
1. **Best Digital Agency 2023** - Indonesian Digital Association
2. **Innovation Excellence Award 2023** - Tech Innovation Forum
3. **Top Startup Company 2022** - Startup Indonesia
4. **Customer Choice Award 2022** - Business Review Magazine

## 🔄 Data Relationships

The seeder creates data with proper relationships:

```
Themes ────┐
           ├──> Website Settings <──── Companies <──┬──> Users
           │                                         │
Payment Accounts ──> Payments <──── Subscriptions <─┘
                                    
Companies ──┬──> Menu Items
            ├──> Services
            ├──> News
            ├──> Portfolio
            ├──> Gallery
            ├──> Partners
            ├──> Team
            ├──> Careers
            └──> Awards
```

## 🧹 Clearing Data

The seeder automatically clears all collections before seeding. If you want to manually clear data, you can run the seeder again - it will always start fresh.

## ⚠️ Important Notes

1. **All passwords are hashed** using bcrypt with salt rounds of 10
2. **Data is consistent** - all references use proper ObjectIds
3. **Timestamps are realistic** - created dates are varied for natural appearance
4. **Indonesian context** - All data uses Indonesian language and realistic Indonesian company information
5. **Image paths are placeholders** - You'll need to upload actual images to match the paths

## 🚀 Next Steps

After seeding:
1. Start the application: `npm run start:dev`
2. Login with any of the credentials above
3. Explore the API endpoints
4. Test CRUD operations
5. Upload real images to replace placeholders

## 📝 Troubleshooting

### Connection Issues
```bash
Error: connect ECONNREFUSED
```
**Solution**: Ensure MongoDB is running and connection string in `.env` is correct

### Duplicate Key Errors
```bash
Error: E11000 duplicate key error
```
**Solution**: The seeder clears data first, but if you see this, manually drop the collections or database

### Import Errors
```bash
Cannot find module '@nestjs/mongoose'
```
**Solution**: Run `npm install` to ensure all dependencies are installed

## 📧 Support

For issues or questions about the seeder:
1. Check that all models are properly imported
2. Verify MongoDB connection
3. Ensure all dependencies are installed
4. Check console output for specific errors

---

**Last Updated**: 2024
**Version**: 1.0.0
**Maintainer**: Development Team
