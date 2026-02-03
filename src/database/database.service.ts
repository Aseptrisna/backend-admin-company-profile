import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

// Import all schemas
import { Theme } from '../themes/schemas/theme.schema';
import { PaymentAccount } from '../payment-accounts/schemas/payment-account.schema';
import { Company } from '../companies/schemas/company.schema';
import { User } from '../users/schemas/user.schema';
import { Subscription } from '../subscriptions/schemas/subscription.schema';
import { Payment } from '../payments/schemas/payment.schema';
import { WebsiteSetting } from '../website-settings/schemas/website-setting.schema';
import { Menu } from '../menu/schemas/menu.schema';
import { Service } from '../services/schemas/service.schema';
import { News } from '../news/schemas/news.schema';
import { Portfolio } from '../portfolio/schemas/portfolio.schema';
import { Gallery } from '../gallery/schemas/gallery.schema';
import { Partner } from '../partners/schemas/partner.schema';
import { Team } from '../team/schemas/team.schema';
import { Career } from '../careers/schemas/career.schema';
import { Award } from '../awards/schemas/award.schema';

@Injectable()
export class DatabaseService {
  constructor(
    @InjectModel('Theme') private themeModel: Model<Theme>,
    @InjectModel('PaymentAccount') private paymentAccountModel: Model<PaymentAccount>,
    @InjectModel('Company') private companyModel: Model<Company>,
    @InjectModel('User') private userModel: Model<User>,
    @InjectModel('Subscription') private subscriptionModel: Model<Subscription>,
    @InjectModel('Payment') private paymentModel: Model<Payment>,
    @InjectModel('WebsiteSetting') private websiteSettingModel: Model<WebsiteSetting>,
    @InjectModel('Menu') private menuModel: Model<Menu>,
    @InjectModel('Service') private serviceModel: Model<Service>,
    @InjectModel('News') private newsModel: Model<News>,
    @InjectModel('Portfolio') private portfolioModel: Model<Portfolio>,
    @InjectModel('Gallery') private galleryModel: Model<Gallery>,
    @InjectModel('Partner') private partnerModel: Model<Partner>,
    @InjectModel('Team') private teamModel: Model<Team>,
    @InjectModel('Career') private careerModel: Model<Career>,
    @InjectModel('Award') private awardModel: Model<Award>,
  ) {}

  async seed() {
    console.log('🌱 Starting database seeding...\n');

    // Clear all collections
    await this.clearDatabase();

    // Seed in correct order
    const themes = await this.seedThemes();
    const paymentAccounts = await this.seedPaymentAccounts();
    const companies = await this.seedCompanies();
    const users = await this.seedUsers(companies);
    const subscriptions = await this.seedSubscriptions(companies);
    const payments = await this.seedPayments(companies, subscriptions, paymentAccounts, users);
    await this.seedWebsiteSettings(companies, themes);
    await this.seedMenus(companies);
    await this.seedServices(companies);
    await this.seedNews(companies);
    await this.seedPortfolio(companies);
    await this.seedGallery(companies);
    await this.seedPartners(companies);
    await this.seedTeam(companies);
    await this.seedCareers(companies);
    await this.seedAwards(companies);

    console.log('\n✅ Database seeding completed successfully!');
  }

  private async clearDatabase() {
    console.log('🗑️  Clearing all collections...');
    await Promise.all([
      this.themeModel.deleteMany({}),
      this.paymentAccountModel.deleteMany({}),
      this.companyModel.deleteMany({}),
      this.userModel.deleteMany({}),
      this.subscriptionModel.deleteMany({}),
      this.paymentModel.deleteMany({}),
      this.websiteSettingModel.deleteMany({}),
      this.menuModel.deleteMany({}),
      this.serviceModel.deleteMany({}),
      this.newsModel.deleteMany({}),
      this.portfolioModel.deleteMany({}),
      this.galleryModel.deleteMany({}),
      this.partnerModel.deleteMany({}),
      this.teamModel.deleteMany({}),
      this.careerModel.deleteMany({}),
      this.awardModel.deleteMany({}),
    ]);
    console.log('✓ All collections cleared\n');
  }

  private async seedThemes() {
    console.log('🎨 Seeding themes...');
    const themes = [
      {
        name: 'Modern Blue',
        primaryColor: '#2563eb',
        secondaryColor: '#1e40af',
        accentColor: '#3b82f6',
        textColor: '#1f2937',
        backgroundColor: '#ffffff',
        fontFamily: 'Inter, sans-serif',
        fontSize: '16px',
        borderRadius: '8px',
        layout: 'modern',
        headerStyle: 'fixed',
        footerStyle: 'detailed',
        buttonStyle: 'rounded',
        cardStyle: 'shadow',
        animationSpeed: 'normal',
        isActive: true,
        isDefault: true,
      },
      {
        name: 'Corporate Red',
        primaryColor: '#dc2626',
        secondaryColor: '#991b1b',
        accentColor: '#ef4444',
        textColor: '#111827',
        backgroundColor: '#f9fafb',
        fontFamily: 'Roboto, sans-serif',
        fontSize: '16px',
        borderRadius: '4px',
        layout: 'corporate',
        headerStyle: 'static',
        footerStyle: 'simple',
        buttonStyle: 'square',
        cardStyle: 'border',
        animationSpeed: 'slow',
        isActive: true,
        isDefault: false,
      },
      {
        name: 'Creative Purple',
        primaryColor: '#9333ea',
        secondaryColor: '#7e22ce',
        accentColor: '#a855f7',
        textColor: '#1f2937',
        backgroundColor: '#ffffff',
        fontFamily: 'Poppins, sans-serif',
        fontSize: '16px',
        borderRadius: '16px',
        layout: 'modern',
        headerStyle: 'transparent',
        footerStyle: 'minimal',
        buttonStyle: 'pill',
        cardStyle: 'shadow',
        animationSpeed: 'fast',
        isActive: true,
        isDefault: false,
      },
      {
        name: 'Tech Green',
        primaryColor: '#059669',
        secondaryColor: '#047857',
        accentColor: '#10b981',
        textColor: '#111827',
        backgroundColor: '#f3f4f6',
        fontFamily: 'Source Sans Pro, sans-serif',
        fontSize: '16px',
        borderRadius: '6px',
        layout: 'minimal',
        headerStyle: 'fixed',
        footerStyle: 'detailed',
        buttonStyle: 'rounded',
        cardStyle: 'flat',
        animationSpeed: 'normal',
        isActive: true,
        isDefault: false,
      },
    ];

    const createdThemes = await this.themeModel.insertMany(themes);
    console.log(`✓ Created ${createdThemes.length} themes\n`);
    return createdThemes;
  }

  private async seedPaymentAccounts() {
    console.log('💳 Seeding payment accounts...');
    const accounts = [
      {
        type: 'bank_transfer',
        name: 'BCA',
        accountNumber: '1234567890',
        accountName: 'PT Logic Frame Indonesia',
        bankName: 'Bank Central Asia',
        instructions: 'Transfer ke rekening BCA dan upload bukti transfer',
        isActive: true,
        isDefault: true,
        order: 1,
      },
      {
        type: 'bank_transfer',
        name: 'Mandiri',
        accountNumber: '9876543210',
        accountName: 'PT Logic Frame Indonesia',
        bankName: 'Bank Mandiri',
        instructions: 'Transfer ke rekening Mandiri dan upload bukti transfer',
        isActive: true,
        isDefault: false,
        order: 2,
      },
      {
        type: 'e-wallet',
        name: 'GoPay',
        accountNumber: '081234567890',
        accountName: 'Logic Frame',
        instructions: 'Transfer ke GoPay dan upload bukti transfer',
        isActive: true,
        isDefault: false,
        order: 3,
      },
      {
        type: 'e-wallet',
        name: 'OVO',
        accountNumber: '081234567890',
        accountName: 'Logic Frame',
        instructions: 'Transfer ke OVO dan upload bukti transfer',
        isActive: true,
        isDefault: false,
        order: 4,
      },
    ];

    const createdAccounts = await this.paymentAccountModel.insertMany(accounts);
    console.log(`✓ Created ${createdAccounts.length} payment accounts\n`);
    return createdAccounts;
  }

  private async seedCompanies() {
    console.log('🏢 Seeding companies...');
    const companies = [
      {
        name: 'PT Teknologi Maju Indonesia',
        slug: 'teknologi-maju',
        email: 'info@teknologimaju.co.id',
        phone: '+62 21 1234 5678',
        address: 'Jl. Sudirman No. 123, Jakarta Pusat, DKI Jakarta 10220',
        logo: '/uploads/logos/teknologi-maju.png',
        description: 'Perusahaan teknologi terdepan yang menyediakan solusi IT dan transformasi digital untuk berbagai industri di Indonesia.',
        status: 'active',
      },
      {
        name: 'CV Kreatif Digital Solution',
        slug: 'kreatif-digital',
        email: 'hello@kreatifdigital.com',
        phone: '+62 22 9876 5432',
        address: 'Jl. Braga No. 45, Bandung, Jawa Barat 40111',
        logo: '/uploads/logos/kreatif-digital.png',
        description: 'Agensi kreatif yang fokus pada desain, branding, dan pengembangan website untuk UMKM dan startup.',
        status: 'active',
      },
      {
        name: 'PT Solusi Bisnis Profesional',
        slug: 'solusi-bisnis',
        email: 'contact@solusibisnis.co.id',
        phone: '+62 31 5555 7777',
        address: 'Jl. HR Muhammad No. 88, Surabaya, Jawa Timur 60241',
        logo: '/uploads/logos/solusi-bisnis.png',
        description: 'Konsultan bisnis dan IT yang membantu perusahaan mengoptimalkan operasional dan meningkatkan produktivitas.',
        status: 'active',
      },
    ];

    const createdCompanies = await this.companyModel.insertMany(companies);
    console.log(`✓ Created ${createdCompanies.length} companies\n`);
    return createdCompanies;
  }

  private async seedUsers(companies: any[]) {
    console.log('👤 Seeding users...');
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const users = [
      {
        name: 'Super Admin',
        email: 'superadmin@admin.com',
        password: hashedPassword,
        role: 'superadmin',
        avatar: '/uploads/avatars/superadmin.png',
        phone: '+62 812 3456 7890',
        position: 'System Administrator',
        status: 'active',
        isEmailVerified: true, // Pre-verified for seed data
        companyId: null,
      },
      {
        name: 'Admin Teknologi Maju',
        email: 'admin@teknologimaju.co.id',
        password: hashedPassword,
        role: 'admin',
        avatar: '/uploads/avatars/admin-tm.png',
        phone: '+62 811 1111 1111',
        position: 'Administrator',
        status: 'active',
        isEmailVerified: true, // Pre-verified for seed data
        companyId: companies[0]._id,
      },
      {
        name: 'Admin Kreatif Digital',
        email: 'admin@kreatifdigital.com',
        password: hashedPassword,
        role: 'admin',
        avatar: '/uploads/avatars/admin-kd.png',
        phone: '+62 822 2222 2222',
        position: 'Administrator',
        status: 'active',
        isEmailVerified: true, // Pre-verified for seed data
        companyId: companies[1]._id,
      },
      {
        name: 'Admin Solusi Bisnis',
        email: 'admin@solusibisnis.co.id',
        password: hashedPassword,
        role: 'admin',
        avatar: '/uploads/avatars/admin-sb.png',
        phone: '+62 833 3333 3333',
        position: 'Administrator',
        status: 'active',
        isEmailVerified: true, // Pre-verified for seed data
        companyId: companies[2]._id,
      },
    ];

    const createdUsers = await this.userModel.insertMany(users);
    console.log(`✓ Created ${createdUsers.length} users (password: password123)\n`);
    return createdUsers;
  }

  private async seedSubscriptions(companies: any[]) {
    console.log('📋 Seeding subscriptions...');
    const now = new Date();
    const subscriptions = [
      {
        companyId: companies[0]._id,
        plan: 'basic',
        billingCycle: 'monthly',
        price: 500000,
        startDate: new Date(now.getFullYear(), now.getMonth(), 1),
        endDate: new Date(now.getFullYear(), now.getMonth() + 1, 0),
        status: 'active',
        autoRenew: true,
        features: {
          maxWebsites: 1,
          maxStorage: 1024,
          customDomain: false,
          prioritySupport: false,
        },
      },
      {
        companyId: companies[1]._id,
        plan: 'professional',
        billingCycle: 'yearly',
        price: 10000000,
        startDate: new Date(now.getFullYear(), 0, 1),
        endDate: new Date(now.getFullYear(), 11, 31),
        status: 'active',
        autoRenew: true,
        features: {
          maxWebsites: 5,
          maxStorage: 10240,
          customDomain: true,
          prioritySupport: true,
        },
      },
      {
        companyId: companies[2]._id,
        plan: 'enterprise',
        billingCycle: 'yearly',
        price: 25000000,
        startDate: new Date(now.getFullYear(), 0, 1),
        endDate: new Date(now.getFullYear(), 11, 31),
        status: 'active',
        autoRenew: true,
        features: {
          maxWebsites: 999,
          maxStorage: 102400,
          customDomain: true,
          prioritySupport: true,
        },
      },
    ];

    const createdSubscriptions = await this.subscriptionModel.insertMany(subscriptions);
    console.log(`✓ Created ${createdSubscriptions.length} subscriptions\n`);
    return createdSubscriptions;
  }

  private async seedPayments(companies: any[], subscriptions: any[], paymentAccounts: any[], users: any[]) {
    console.log('💰 Seeding payments...');
    const superadmin = users.find(u => u.role === 'superadmin');
    const now = new Date();
    
    const payments: any[] = [];
    for (let i = 0; i < companies.length; i++) {
      payments.push(
        {
          companyId: companies[i]._id,
          subscriptionId: subscriptions[i]._id,
          amount: subscriptions[i].price,
          paymentMethod: 'bank_transfer',
          paymentAccountId: paymentAccounts[0]._id,
          paymentProof: `/uploads/payments/proof-${i}-1.jpg`,
          status: 'approved',
          verifiedBy: superadmin._id,
          verifiedAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          transactionId: `TRX${Date.now()}${i}1`,
          notes: 'Pembayaran langganan awal',
        },
        {
          companyId: companies[i]._id,
          subscriptionId: subscriptions[i]._id,
          amount: subscriptions[i].price,
          paymentMethod: 'bank_transfer',
          paymentAccountId: paymentAccounts[1]._id,
          paymentProof: `/uploads/payments/proof-${i}-2.jpg`,
          status: 'approved',
          verifiedBy: superadmin._id,
          verifiedAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
          transactionId: `TRX${Date.now()}${i}2`,
          notes: 'Pembayaran perpanjangan',
        },
        {
          companyId: companies[i]._id,
          subscriptionId: subscriptions[i]._id,
          amount: subscriptions[i].price,
          paymentMethod: 'e-wallet',
          paymentAccountId: paymentAccounts[2]._id,
          paymentProof: `/uploads/payments/proof-${i}-3.jpg`,
          status: 'pending',
          transactionId: `TRX${Date.now()}${i}3`,
          notes: 'Menunggu verifikasi',
        }
      );
    }

    const createdPayments = await this.paymentModel.insertMany(payments);
    console.log(`✓ Created ${createdPayments.length} payments\n`);
    return createdPayments;
  }

  private async seedWebsiteSettings(companies: any[], themes: any[]) {
    console.log('⚙️  Seeding website settings...');
    const settings = companies.map((company, index) => ({
      companyId: company._id,
      siteTitle: company.name,
      siteTagline: `${company.description.substring(0, 100)}...`,
      logo: company.logo,
      favicon: `/uploads/favicons/${company.slug}.ico`,
      defaultDomain: `${company.slug}.logicframe.id`,
      customDomain: index === 2 ? `www.${company.slug}.com` : undefined,
      domainStatus: index === 2 ? 'verified' : 'not_configured',
      sslEnabled: index === 2,
      metaTitle: `${company.name} - Solusi Digital Terpercaya`,
      metaDescription: company.description,
      metaKeywords: 'teknologi, digital, solusi, indonesia',
      googleAnalytics: index === 0 ? 'UA-123456789-1' : undefined,
      facebookPixel: index === 1 ? '1234567890' : undefined,
      socialMedia: {
        facebook: `https://facebook.com/${company.slug}`,
        instagram: `https://instagram.com/${company.slug}`,
        linkedin: `https://linkedin.com/company/${company.slug}`,
        twitter: `https://twitter.com/${company.slug}`,
        youtube: `https://youtube.com/@${company.slug}`,
      },
      contactInfo: {
        phone: company.phone,
        email: company.email,
        address: company.address,
        whatsapp: company.phone.replace(/\s/g, ''),
      },
      themeId: themes[index]._id,
    }));

    const createdSettings = await this.websiteSettingModel.insertMany(settings);
    console.log(`✓ Created ${createdSettings.length} website settings\n`);
    return createdSettings;
  }

  private async seedMenus(companies: any[]) {
    console.log('🔗 Seeding menus...');
    const menus: any[] = [];
    const menuItems = [
      { label: 'Beranda', url: '/', type: 'internal', order: 1 },
      { label: 'Tentang Kami', url: '/about', type: 'internal', order: 2 },
      { label: 'Layanan', url: '/services', type: 'internal', order: 3 },
      { label: 'Portfolio', url: '/portfolio', type: 'internal', order: 4 },
      { label: 'Berita', url: '/news', type: 'internal', order: 5 },
      { label: 'Kontak', url: '/contact', type: 'internal', order: 6 },
    ];

    for (const company of companies) {
      for (const item of menuItems) {
        menus.push({
          companyId: company._id,
          ...item,
          isVisible: true,
        });
      }
    }

    const createdMenus = await this.menuModel.insertMany(menus);
    console.log(`✓ Created ${createdMenus.length} menu items\n`);
    return createdMenus;
  }

  private async seedServices(companies: any[]) {
    console.log('🛠️  Seeding services...');
    const services: any[] = [];
    const serviceData = [
      {
        title: 'Pembuatan Website',
        description: 'Layanan pembuatan website profesional dengan desain modern dan responsif untuk berbagai kebutuhan bisnis Anda.',
        icon: 'globe',
        features: ['Desain Responsif', 'SEO Friendly', 'Admin Panel', 'Maintenance 3 Bulan'],
        price: 'Mulai dari Rp 5.000.000',
        order: 1,
      },
      {
        title: 'Aplikasi Mobile',
        description: 'Pengembangan aplikasi mobile untuk Android dan iOS dengan teknologi terkini dan performa optimal.',
        icon: 'smartphone',
        features: ['Native Development', 'Cross Platform', 'API Integration', 'Push Notification'],
        price: 'Mulai dari Rp 15.000.000',
        order: 2,
      },
      {
        title: 'Digital Marketing',
        description: 'Strategi pemasaran digital komprehensif untuk meningkatkan visibilitas dan engagement bisnis Anda.',
        icon: 'trending-up',
        features: ['Social Media Management', 'SEO/SEM', 'Content Marketing', 'Analytics'],
        price: 'Mulai dari Rp 3.000.000/bulan',
        order: 3,
      },
      {
        title: 'Branding & Design',
        description: 'Pembuatan identitas brand yang kuat dan desain visual yang menarik untuk membedakan bisnis Anda.',
        icon: 'palette',
        features: ['Logo Design', 'Brand Identity', 'Marketing Materials', 'Brand Guidelines'],
        price: 'Mulai dari Rp 7.000.000',
        order: 4,
      },
      {
        title: 'Konsultasi IT',
        description: 'Konsultasi teknologi informasi untuk membantu bisnis Anda dalam transformasi digital dan optimasi sistem.',
        icon: 'users',
        features: ['IT Strategy', 'Technology Assessment', 'Digital Transformation', 'Training'],
        price: 'Mulai dari Rp 2.000.000/sesi',
        order: 5,
      },
      {
        title: 'E-Commerce Development',
        description: 'Pengembangan platform e-commerce lengkap dengan payment gateway dan inventory management.',
        icon: 'shopping-cart',
        features: ['Multi Vendor Support', 'Payment Gateway', 'Inventory System', 'Analytics Dashboard'],
        price: 'Mulai dari Rp 20.000.000',
        order: 6,
      },
      {
        title: 'Cloud Solutions',
        description: 'Layanan migrasi dan manajemen infrastruktur cloud untuk meningkatkan skalabilitas bisnis.',
        icon: 'cloud',
        features: ['Cloud Migration', 'DevOps Setup', 'Auto Scaling', '24/7 Monitoring'],
        price: 'Mulai dari Rp 10.000.000',
        order: 7,
      },
      {
        title: 'UI/UX Design Services',
        description: 'Desain interface yang intuitif dan user experience yang optimal untuk aplikasi dan website Anda.',
        icon: 'design',
        features: ['User Research', 'Wireframing', 'Prototyping', 'Usability Testing'],
        price: 'Mulai dari Rp 8.000.000',
        order: 8,
      },
      {
        title: 'Maintenance & Support',
        description: 'Layanan pemeliharaan dan dukungan teknis untuk memastikan sistem Anda berjalan optimal.',
        icon: 'tool',
        features: ['Bug Fixing', 'Security Updates', 'Performance Optimization', 'Technical Support'],
        price: 'Mulai dari Rp 2.500.000/bulan',
        order: 9,
      },
      {
        title: 'API Development',
        description: 'Pengembangan RESTful API dan GraphQL untuk integrasi sistem dan aplikasi mobile.',
        icon: 'code',
        features: ['RESTful API', 'GraphQL', 'Documentation', 'Rate Limiting'],
        price: 'Mulai dari Rp 12.000.000',
        order: 10,
      },
    ];

    for (const company of companies) {
      for (const service of serviceData) {
        services.push({
          companyId: company._id,
          ...service,
          status: 'active',
        });
      }
    }

    const createdServices = await this.serviceModel.insertMany(services);
    console.log(`✓ Created ${createdServices.length} services\n`);
    return createdServices;
  }

  private async seedNews(companies: any[]) {
    console.log('📰 Seeding news...');
    const news: any[] = [];
    const newsData = [
      {
        title: 'Peluncuran Platform Digital Terbaru untuk UMKM Indonesia',
        slug: 'peluncuran-platform-digital-umkm',
        excerpt: 'Kami dengan bangga mengumumkan peluncuran platform digital terbaru yang dirancang khusus untuk membantu UMKM Indonesia go digital.',
        content: '<p>Platform digital terbaru kami hadir dengan berbagai fitur unggulan yang dirancang khusus untuk memenuhi kebutuhan UMKM Indonesia dalam era digital. Platform ini menawarkan solusi lengkap mulai dari pembuatan website, manajemen inventory, hingga sistem pembayaran digital yang terintegrasi.</p><p>Fitur-fitur unggulan meliputi dashboard yang user-friendly, integrasi dengan berbagai payment gateway, dan tools marketing automation yang powerful. Dengan platform ini, UMKM dapat dengan mudah mengelola bisnis mereka secara online dan menjangkau pasar yang lebih luas.</p>',
        category: 'Product Launch',
        author: 'Tim Redaksi',
        status: 'published',
        featured: true,
        publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Tips Memilih Platform E-Commerce yang Tepat untuk Bisnis',
        slug: 'tips-memilih-platform-ecommerce',
        excerpt: 'Panduan lengkap memilih platform e-commerce yang sesuai dengan kebutuhan bisnis online Anda.',
        content: '<p>Memilih platform e-commerce yang tepat adalah keputusan penting yang dapat mempengaruhi kesuksesan bisnis online Anda. Ada beberapa faktor yang perlu dipertimbangkan seperti biaya, kemudahan penggunaan, fitur yang tersedia, dan skalabilitas.</p><p>Platform yang baik harus memiliki sistem pembayaran yang aman, manajemen produk yang mudah, dan dukungan untuk berbagai metode pengiriman. Selain itu, pertimbangkan juga aspek SEO dan kemampuan integrasi dengan tools marketing lainnya.</p>',
        category: 'Tutorial',
        author: 'Marketing Team',
        status: 'published',
        featured: false,
        publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Tren Teknologi Digital 2024 yang Wajib Diketahui',
        slug: 'tren-teknologi-digital-2024',
        excerpt: 'Simak tren teknologi digital terbaru di tahun 2024 yang akan mengubah landscape bisnis digital di Indonesia.',
        content: '<p>Tahun 2024 membawa berbagai inovasi teknologi yang akan mengubah cara bisnis beroperasi. AI dan machine learning semakin mudah diakses, memungkinkan bisnis kecil untuk mengimplementasikan automasi yang sophisticated.</p><p>Cloud computing terus berkembang dengan penawaran yang semakin terjangkau, sementara teknologi blockchain mulai diadopsi untuk berbagai use case di luar cryptocurrency. Mobile-first approach bukan lagi pilihan tapi keharusan.</p>',
        category: 'Technology',
        author: 'Tech Expert',
        status: 'published',
        featured: true,
        publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Strategi Digital Marketing yang Efektif di Era Modern',
        slug: 'strategi-digital-marketing-efektif',
        excerpt: 'Pelajari strategi digital marketing yang terbukti efektif meningkatkan penjualan dan brand awareness.',
        content: '<p>Digital marketing di era modern memerlukan pendekatan yang holistik dan data-driven. Content marketing yang berkualitas menjadi kunci untuk membangun trust dengan audience. Social media marketing harus dilakukan dengan konsisten dan authentic.</p><p>Penggunaan paid advertising seperti Google Ads dan Facebook Ads perlu dioptimasi dengan targeting yang tepat. Email marketing masih efektif jika dilakukan dengan personalisasi yang baik. Analytics dan measurement sangat penting untuk mengevaluasi ROI dari setiap campaign.</p>',
        category: 'Marketing',
        author: 'Marketing Strategist',
        status: 'published',
        featured: false,
        publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Keamanan Data dalam Aplikasi Web: Best Practices',
        slug: 'keamanan-data-aplikasi-web',
        excerpt: 'Panduan best practices untuk menjaga keamanan data pengguna dalam aplikasi web modern.',
        content: '<p>Keamanan data adalah prioritas utama dalam pengembangan aplikasi web. Implementasi HTTPS, enkripsi data, dan authentication yang robust adalah fondasi dasar. Regular security audit dan penetration testing perlu dilakukan secara berkala.</p><p>Proteksi terhadap common vulnerabilities seperti SQL injection, XSS, dan CSRF harus diimplementasikan dengan benar. Data backup dan disaster recovery plan juga penting untuk mengantisipasi worst case scenario.</p>',
        category: 'Security',
        author: 'Security Expert',
        status: 'published',
        featured: false,
        publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Transformasi Digital: Langkah Awal untuk Perusahaan Tradisional',
        slug: 'transformasi-digital-perusahaan',
        excerpt: 'Cara memulai transformasi digital bagi perusahaan tradisional yang ingin go digital.',
        content: '<p>Transformasi digital bukan hanya tentang adopsi teknologi, tapi juga perubahan mindset dan kultur organisasi. Langkah pertama adalah melakukan assessment terhadap kondisi existing dan menentukan goals yang jelas.</p><p>Mulai dengan digitalisasi proses yang paling critical dan memberikan impact terbesar. Training dan change management sangat penting untuk memastikan adopsi yang sukses. Partner dengan technology provider yang berpengalaman dapat mempercepat proses transformasi.</p>',
        category: 'Business',
        author: 'Business Consultant',
        status: 'published',
        featured: false,
        publishedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Mengoptimalkan Performa Website untuk Mobile Users',
        slug: 'optimasi-performa-website-mobile',
        excerpt: 'Cara meningkatkan performa website untuk pengalaman mobile yang lebih baik.',
        content: '<p>Mobile traffic telah melampaui desktop traffic, membuat optimasi mobile menjadi sangat penting. Page load time yang cepat adalah kunci untuk mengurangi bounce rate dan meningkatkan conversion. Implementasi lazy loading, image optimization, dan code minification sangat membantu.</p><p>Progressive Web App (PWA) dapat memberikan pengalaman seperti native app. Google AMP juga dapat dipertimbangkan untuk content-heavy websites. Testing di berbagai device dan network condition sangat penting.</p>',
        category: 'Technology',
        author: 'Web Developer',
        status: 'published',
        featured: false,
        publishedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Membangun Personal Brand di Era Digital',
        slug: 'membangun-personal-brand-digital',
        excerpt: 'Strategi efektif untuk membangun dan mengembangkan personal brand Anda di dunia digital.',
        content: '<p>Personal branding di era digital sangat penting untuk profesional dan entrepreneur. Konsistensi dalam messaging dan content creation adalah kunci utama. Platform seperti LinkedIn, Twitter, dan Instagram dapat digunakan strategis untuk membangun authority.</p><p>Share valuable content secara konsisten, engage dengan audience, dan showcase expertise Anda. Networking online sama pentingnya dengan offline networking. Authenticity adalah yang paling penting dalam membangun trust.</p>',
        category: 'Business',
        author: 'Brand Strategist',
        status: 'published',
        featured: false,
        publishedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Panduan Lengkap SEO untuk Pemula',
        slug: 'panduan-seo-pemula',
        excerpt: 'Tutorial lengkap search engine optimization untuk meningkatkan ranking website Anda.',
        content: '<p>SEO adalah strategi jangka panjang untuk meningkatkan organic traffic. Keyword research adalah foundation dari SEO strategy yang baik. On-page optimization meliputi meta tags, heading structure, dan content quality.</p><p>Technical SEO seperti site speed, mobile-friendliness, dan structured data juga sangat penting. Off-page SEO fokus pada link building dan brand mentions. Regular monitoring dan adjustment diperlukan untuk hasil yang optimal.</p>',
        category: 'Marketing',
        author: 'SEO Specialist',
        status: 'published',
        featured: true,
        publishedAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Kerjasama Strategis dengan Partner Baru di Bidang Cloud Computing',
        slug: 'kerjasama-cloud-computing',
        excerpt: 'Kami mengumumkan kerjasama strategis yang akan membawa layanan cloud computing kami ke level berikutnya.',
        content: '<p>Kami sangat senang mengumumkan partnership strategis dengan provider cloud computing terkemuka. Kerjasama ini akan memungkinkan kami memberikan layanan yang lebih reliable, scalable, dan cost-effective kepada klien.</p><p>Dengan infrastruktur cloud yang lebih robust, kami dapat menawarkan solusi enterprise-grade dengan SLA yang lebih baik. Klien existing akan mendapatkan benefit dari upgrade ini tanpa biaya tambahan.</p>',
        category: 'Company News',
        author: 'Management',
        status: 'published',
        featured: true,
        publishedAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Workshop Gratis: Introduction to Web Development',
        slug: 'workshop-web-development',
        excerpt: 'Ikuti workshop gratis kami untuk belajar dasar-dasar web development dari para expert.',
        content: '<p>Kami mengadakan workshop gratis untuk siapa saja yang ingin memulai karir di web development. Workshop ini akan cover HTML, CSS, JavaScript basics, dan pengenalan modern frameworks.</p><p>Peserta akan mendapatkan hands-on experience, materials, dan certificate of completion. Limited seats available, daftar segera!</p>',
        category: 'Event',
        author: 'Event Organizer',
        status: 'published',
        featured: false,
        publishedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Case Study: Meningkatkan Conversion Rate hingga 300%',
        slug: 'case-study-conversion-rate',
        excerpt: 'Pelajari bagaimana kami membantu klien meningkatkan conversion rate secara drastis.',
        content: '<p>Dalam case study ini, kami akan share bagaimana strategi optimization yang kami implementasikan berhasil meningkatkan conversion rate klien hingga 300% dalam 6 bulan.</p><p>Kombinasi dari UX improvements, A/B testing, dan targeted marketing campaigns memberikan hasil yang luar biasa. Learn from our approach dan apply ke bisnis Anda.</p>',
        category: 'Case Study',
        author: 'Success Team',
        status: 'published',
        featured: true,
        publishedAt: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Pentingnya Backup dan Disaster Recovery Plan',
        slug: 'backup-disaster-recovery',
        excerpt: 'Mengapa setiap bisnis harus memiliki strategi backup dan disaster recovery yang solid.',
        content: '<p>Data loss dapat terjadi kapan saja akibat hardware failure, cyber attack, atau human error. Backup strategy yang baik adalah insurance untuk business continuity. Implementasi 3-2-1 backup rule: 3 copies, 2 different media, 1 offsite.</p><p>Disaster recovery plan harus regularly tested dan updated. Cloud backup solutions menawarkan convenience dan reliability. Jangan tunggu sampai terlambat untuk implement backup strategy.</p>',
        category: 'Technology',
        author: 'Infrastructure Team',
        status: 'published',
        featured: false,
        publishedAt: new Date(Date.now() - 55 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Hiring: We are Growing Our Team!',
        slug: 'hiring-announcement',
        excerpt: 'Kami membuka berbagai posisi untuk talenta terbaik yang ingin bergabung dengan tim kami.',
        content: '<p>Seiring dengan pertumbuhan bisnis kami, kami membuka lowongan untuk berbagai posisi termasuk software engineers, designers, dan marketing specialists. Join our dynamic team dan grow your career dengan kami.</p><p>Kami menawarkan competitive salary, flexible working hours, dan berbagai benefits menarik. Check out our careers page untuk informasi lebih lanjut.</p>',
        category: 'Company News',
        author: 'HR Department',
        status: 'published',
        featured: false,
        publishedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Mengenal Microservices Architecture',
        slug: 'microservices-architecture',
        excerpt: 'Panduan memahami microservices architecture dan kapan sebaiknya digunakan.',
        content: '<p>Microservices architecture membagi aplikasi menjadi services kecil yang independent. Setiap service memiliki responsibility yang jelas dan dapat di-deploy secara terpisah. Approach ini memberikan scalability dan flexibility yang lebih baik.</p><p>Namun, microservices juga membawa complexity dalam deployment, monitoring, dan debugging. Pertimbangkan trade-offs sebelum migrate dari monolithic architecture. Start small dan scale gradually.</p>',
        category: 'Technology',
        author: 'System Architect',
        status: 'published',
        featured: false,
        publishedAt: new Date(Date.now() - 65 * 24 * 60 * 60 * 1000),
      },
    ];

    for (const company of companies) {
      for (const article of newsData) {
        news.push({
          companyId: company._id,
          ...article,
          slug: `${article.slug}-${company.slug}`,
          image: `https://via.placeholder.com/800x600/3b82f6/ffffff?text=${encodeURIComponent(article.title.substring(0, 30))}`,
        });
      }
    }

    const createdNews = await this.newsModel.insertMany(news);
    console.log(`✓ Created ${createdNews.length} news articles\n`);
    return createdNews;
  }

  private async seedPortfolio(companies: any[]) {
    console.log('💼 Seeding portfolio...');
    const portfolio: any[] = [];
    const portfolioData = [
      {
        title: 'E-Commerce Platform untuk Fashion Retail',
        client: 'PT Maju Fashion',
        category: 'E-Commerce',
        description: 'Pengembangan platform e-commerce lengkap dengan sistem inventory, payment gateway, dan dashboard analytics untuk retail fashion terkemuka.',
        technologies: ['React', 'Node.js', 'MongoDB', 'Stripe'],
        projectUrl: 'https://majufashion.com',
        completedAt: new Date(2023, 10, 15),
        featured: true,
      },
      {
        title: 'Aplikasi Mobile Banking',
        client: 'Bank Digital Indonesia',
        category: 'Mobile App',
        description: 'Aplikasi mobile banking dengan fitur transfer, pembayaran tagihan, dan investasi digital yang aman dan user-friendly.',
        technologies: ['React Native', 'Java', 'PostgreSQL', 'AWS'],
        projectUrl: 'https://apps.bankdigital.co.id',
        completedAt: new Date(2023, 9, 20),
        featured: true,
      },
      {
        title: 'Company Profile Website',
        client: 'PT Indah Property',
        category: 'Website',
        description: 'Website company profile modern dengan showcase properti, virtual tour, dan sistem booking viewing online.',
        technologies: ['Next.js', 'Tailwind CSS', 'Strapi', 'Cloudinary'],
        projectUrl: 'https://indahproperty.co.id',
        completedAt: new Date(2023, 8, 10),
        featured: false,
      },
      {
        title: 'Learning Management System',
        client: 'Universitas Digital',
        category: 'Web Application',
        description: 'Platform LMS lengkap dengan fitur video conference, assignment management, dan grading system untuk institusi pendidikan.',
        technologies: ['Vue.js', 'Laravel', 'MySQL', 'WebRTC'],
        projectUrl: 'https://lms.universitasdigital.ac.id',
        completedAt: new Date(2023, 7, 25),
        featured: false,
      },
      {
        title: 'Restaurant Management System',
        client: 'Resto Chain Indonesia',
        category: 'Web Application',
        description: 'Sistem manajemen restoran terintegrasi dengan POS, inventory, dan online ordering untuk chain restaurant.',
        technologies: ['Angular', 'NestJS', 'PostgreSQL', 'Redis'],
        projectUrl: 'https://restochainid.com',
        completedAt: new Date(2023, 6, 12),
        featured: true,
      },
      {
        title: 'Healthcare Mobile App',
        client: 'Klinik Sehat Nusantara',
        category: 'Mobile App',
        description: 'Aplikasi kesehatan dengan fitur booking dokter, telemedicine, dan medical records digital.',
        technologies: ['Flutter', 'Firebase', 'Python', 'TensorFlow'],
        projectUrl: 'https://kliniksehats.co.id/app',
        completedAt: new Date(2023, 5, 8),
        featured: true,
      },
      {
        title: 'Logistics Tracking Platform',
        client: 'PT Logistik Cepat',
        category: 'Web Application',
        description: 'Platform tracking pengiriman real-time dengan GPS integration dan automated notification system.',
        technologies: ['React', 'Express', 'MongoDB', 'Socket.io'],
        projectUrl: 'https://logistikcepat.id',
        completedAt: new Date(2023, 4, 20),
        featured: false,
      },
      {
        title: 'Property Marketplace',
        client: 'Rumah Kita Platform',
        category: 'E-Commerce',
        description: 'Marketplace properti dengan fitur virtual tour 360°, mortgage calculator, dan chatbot AI assistant.',
        technologies: ['Next.js', 'GraphQL', 'PostgreSQL', 'Three.js'],
        projectUrl: 'https://rumahkita.co.id',
        completedAt: new Date(2023, 3, 15),
        featured: true,
      },
      {
        title: 'HR Management System',
        client: 'PT Multi Industri',
        category: 'Web Application',
        description: 'Sistem HRIS lengkap dengan payroll, attendance, performance review, dan recruitment module.',
        technologies: ['Vue.js', 'Django', 'PostgreSQL', 'Celery'],
        projectUrl: 'https://hris.multiindustri.co.id',
        completedAt: new Date(2023, 2, 28),
        featured: false,
      },
      {
        title: 'Event Management Platform',
        client: 'EventPro Indonesia',
        category: 'Web Application',
        description: 'Platform manajemen event dengan ticketing system, check-in app, dan analytics dashboard.',
        technologies: ['React', 'Node.js', 'MySQL', 'Stripe'],
        projectUrl: 'https://eventpro.id',
        completedAt: new Date(2023, 1, 10),
        featured: false,
      },
      {
        title: 'Social Media Dashboard',
        client: 'Digital Marketing Agency',
        category: 'Web Application',
        description: 'Dashboard terintegrasi untuk manage multiple social media accounts dengan scheduling dan analytics.',
        technologies: ['React', 'Python', 'MongoDB', 'Redis'],
        projectUrl: 'https://socialdash.agency',
        completedAt: new Date(2023, 0, 20),
        featured: false,
      },
      {
        title: 'Inventory Management System',
        client: 'PT Distribusi Nasional',
        category: 'Web Application',
        description: 'Sistem inventory multi-warehouse dengan barcode scanning dan automated reordering.',
        technologies: ['Angular', 'Java Spring', 'MySQL', 'RabbitMQ'],
        projectUrl: 'https://inventory.distribusinasional.com',
        completedAt: new Date(2022, 11, 5),
        featured: false,
      },
    ];

    for (const company of companies) {
      for (const project of portfolioData) {
        portfolio.push({
          companyId: company._id,
          ...project,
          image: `https://via.placeholder.com/1200x800/6366f1/ffffff?text=${encodeURIComponent(project.title.substring(0, 20))}`,
          gallery: [
            `https://via.placeholder.com/800x600/8b5cf6/ffffff?text=Screenshot+1`,
            `https://via.placeholder.com/800x600/ec4899/ffffff?text=Screenshot+2`,
            `https://via.placeholder.com/800x600/f59e0b/ffffff?text=Screenshot+3`,
          ],
          status: 'active',
        });
      }
    }

    const createdPortfolio = await this.portfolioModel.insertMany(portfolio);
    console.log(`✓ Created ${createdPortfolio.length} portfolio items\n`);
    return createdPortfolio;
  }

  private async seedGallery(companies: any[]) {
    console.log('🖼️  Seeding gallery...');
    const gallery: any[] = [];
    const galleryData = [
      { title: 'Tim Development Meeting', category: 'Office', description: 'Daily standup meeting tim development', order: 1 },
      { title: 'Workshop UI/UX Design', category: 'Event', description: 'Workshop desain UI/UX untuk klien', order: 2 },
      { title: 'Office Space', category: 'Office', description: 'Ruang kerja yang nyaman dan modern', order: 3 },
      { title: 'Team Building Activity', category: 'Event', description: 'Kegiatan team building tahunan', order: 4 },
      { title: 'Project Launch Ceremony', category: 'Event', description: 'Peluncuran project besar', order: 5 },
      { title: 'Tech Meetup', category: 'Event', description: 'Meetup komunitas teknologi', order: 6 },
      { title: 'Award Ceremony', category: 'Achievement', description: 'Penerimaan penghargaan industri', order: 7 },
      { title: 'Client Visit', category: 'Meeting', description: 'Kunjungan klien ke kantor', order: 8 },
      { title: 'Hackathon Event', category: 'Event', description: 'Internal hackathon competition', order: 9 },
      { title: 'Training Session', category: 'Office', description: 'Pelatihan teknologi terbaru', order: 10 },
      { title: 'Company Anniversary', category: 'Event', description: 'Perayaan anniversary perusahaan', order: 11 },
      { title: 'Product Demo Day', category: 'Event', description: 'Demonstrasi produk untuk klien', order: 12 },
      { title: 'Team Outing', category: 'Event', description: 'Kegiatan outing bersama tim', order: 13 },
      { title: 'Office Pantry', category: 'Office', description: 'Area pantry yang cozy', order: 14 },
      { title: 'Conference Room', category: 'Office', description: 'Ruang meeting modern', order: 15 },
      { title: 'Developer Workspace', category: 'Office', description: 'Workspace untuk developer', order: 16 },
      { title: 'Creative Corner', category: 'Office', description: 'Area untuk brainstorming', order: 17 },
      { title: 'Industry Conference', category: 'Event', description: 'Partisipasi di conference industri', order: 18 },
      { title: 'CSR Activity', category: 'Event', description: 'Kegiatan tanggung jawab sosial', order: 19 },
      { title: 'Office Lobby', category: 'Office', description: 'Lobby entrance yang welcoming', order: 20 },
    ];

    for (const company of companies) {
      for (const item of galleryData) {
        gallery.push({
          companyId: company._id,
          ...item,
          image: `https://via.placeholder.com/800x600/10b981/ffffff?text=${encodeURIComponent(item.title.substring(0, 15))}`,
          status: 'active',
        });
      }
    }

    const createdGallery = await this.galleryModel.insertMany(gallery);
    console.log(`✓ Created ${createdGallery.length} gallery items\n`);
    return createdGallery;
  }

  private async seedPartners(companies: any[]) {
    console.log('🤝 Seeding partners...');
    const partners: any[] = [];
    const partnerData = [
      { name: 'Google Cloud Platform', website: 'https://cloud.google.com', description: 'Cloud computing partner', order: 1 },
      { name: 'Microsoft Azure', website: 'https://azure.microsoft.com', description: 'Enterprise cloud solutions', order: 2 },
      { name: 'Amazon Web Services', website: 'https://aws.amazon.com', description: 'Cloud infrastructure', order: 3 },
      { name: 'Stripe', website: 'https://stripe.com', description: 'Payment processing partner', order: 4 },
      { name: 'MongoDB', website: 'https://mongodb.com', description: 'Database solutions', order: 5 },
      { name: 'Vercel', website: 'https://vercel.com', description: 'Deployment platform', order: 6 },
      { name: 'DigitalOcean', website: 'https://digitalocean.com', description: 'Cloud infrastructure provider', order: 7 },
      { name: 'GitHub', website: 'https://github.com', description: 'Version control and collaboration', order: 8 },
      { name: 'Cloudflare', website: 'https://cloudflare.com', description: 'CDN and security services', order: 9 },
      { name: 'SendGrid', website: 'https://sendgrid.com', description: 'Email delivery service', order: 10 },
      { name: 'Twilio', website: 'https://twilio.com', description: 'Communication API platform', order: 11 },
      { name: 'Docker', website: 'https://docker.com', description: 'Container platform', order: 12 },
      { name: 'Redis Labs', website: 'https://redis.com', description: 'In-memory database solutions', order: 13 },
      { name: 'Elastic', website: 'https://elastic.co', description: 'Search and analytics engine', order: 14 },
      { name: 'Datadog', website: 'https://datadoghq.com', description: 'Monitoring and analytics', order: 15 },
    ];

    for (const company of companies) {
      for (const partner of partnerData) {
        partners.push({
          companyId: company._id,
          ...partner,
          logo: `https://via.placeholder.com/300x150/64748b/ffffff?text=${encodeURIComponent(partner.name)}`,
          status: 'active',
        });
      }
    }

    const createdPartners = await this.partnerModel.insertMany(partners);
    console.log(`✓ Created ${createdPartners.length} partners\n`);
    return createdPartners;
  }

  private async seedTeam(companies: any[]) {
    console.log('👥 Seeding team...');
    const team: any[] = [];
    const teamData = [
      {
        name: 'Budi Santoso',
        position: 'Chief Executive Officer',
        bio: 'Pemimpin visioner dengan pengalaman 15 tahun di industri teknologi. Fokus pada inovasi dan pertumbuhan bisnis.',
        email: 'budi@company.com',
        phone: '+62 811 1111 0001',
        socialMedia: { linkedin: 'https://linkedin.com/in/budisantoso', twitter: 'https://twitter.com/budisantoso' },
        order: 1,
      },
      {
        name: 'Siti Nurhaliza',
        position: 'Chief Technology Officer',
        bio: 'Expert dalam software architecture dan cloud computing. Memimpin tim development dengan standar kualitas tinggi.',
        email: 'siti@company.com',
        phone: '+62 811 1111 0002',
        socialMedia: { linkedin: 'https://linkedin.com/in/sitinurhaliza' },
        order: 2,
      },
      {
        name: 'Ahmad Hidayat',
        position: 'Head of Product',
        bio: 'Product manager berpengalaman dengan track record menghasilkan produk yang loved by users.',
        email: 'ahmad@company.com',
        phone: '+62 811 1111 0003',
        socialMedia: { linkedin: 'https://linkedin.com/in/ahmadhidayat' },
        order: 3,
      },
      {
        name: 'Dewi Lestari',
        position: 'Head of Design',
        bio: 'Creative director dengan passion untuk user experience dan visual design yang exceptional.',
        email: 'dewi@company.com',
        phone: '+62 811 1111 0004',
        socialMedia: { linkedin: 'https://linkedin.com/in/dewilestari' },
        order: 4,
      },
      {
        name: 'Rizky Pratama',
        position: 'Head of Marketing',
        bio: 'Digital marketing expert dengan expertise dalam growth hacking dan brand building.',
        email: 'rizky@company.com',
        phone: '+62 811 1111 0005',
        socialMedia: { linkedin: 'https://linkedin.com/in/rizkypratama', twitter: 'https://twitter.com/rizkypratama' },
        order: 5,
      },
      {
        name: 'Andi Wijaya',
        position: 'Senior Backend Developer',
        bio: 'Backend specialist dengan keahlian dalam microservices dan sistem terdistribusi.',
        email: 'andi@company.com',
        phone: '+62 811 1111 0006',
        socialMedia: { linkedin: 'https://linkedin.com/in/andiwijaya', github: 'https://github.com/andiwijaya' },
        order: 6,
      },
      {
        name: 'Maya Putri',
        position: 'Senior Frontend Developer',
        bio: 'Frontend engineer yang passionate tentang web performance dan accessibility.',
        email: 'maya@company.com',
        phone: '+62 811 1111 0007',
        socialMedia: { linkedin: 'https://linkedin.com/in/mayaputri', github: 'https://github.com/mayaputri' },
        order: 7,
      },
      {
        name: 'Fajar Rahman',
        position: 'DevOps Engineer',
        bio: 'DevOps expert dengan fokus pada CI/CD automation dan infrastructure as code.',
        email: 'fajar@company.com',
        phone: '+62 811 1111 0008',
        socialMedia: { linkedin: 'https://linkedin.com/in/fajarrahman' },
        order: 8,
      },
      {
        name: 'Lisa Anggraini',
        position: 'UI/UX Designer',
        bio: 'Designer kreatif dengan eye for detail dan user-centric approach.',
        email: 'lisa@company.com',
        phone: '+62 811 1111 0009',
        socialMedia: { linkedin: 'https://linkedin.com/in/lisaanggraini', behance: 'https://behance.net/lisaanggraini' },
        order: 9,
      },
      {
        name: 'Hendra Gunawan',
        position: 'Project Manager',
        bio: 'Experienced PM dengan track record menyelesaikan project on-time dan on-budget.',
        email: 'hendra@company.com',
        phone: '+62 811 1111 0010',
        socialMedia: { linkedin: 'https://linkedin.com/in/hendragunawan' },
        order: 10,
      },
      {
        name: 'Nina Safitri',
        position: 'QA Engineer',
        bio: 'Quality assurance specialist yang memastikan setiap release bebas dari bug.',
        email: 'nina@company.com',
        phone: '+62 811 1111 0011',
        socialMedia: { linkedin: 'https://linkedin.com/in/ninasafitri' },
        order: 11,
      },
      {
        name: 'Dimas Pratama',
        position: 'Mobile Developer',
        bio: 'Mobile development expert untuk iOS dan Android dengan React Native.',
        email: 'dimas@company.com',
        phone: '+62 811 1111 0012',
        socialMedia: { linkedin: 'https://linkedin.com/in/dimaspratama', github: 'https://github.com/dimaspratama' },
        order: 12,
      },
    ];

    for (const company of companies) {
      for (const member of teamData) {
        team.push({
          companyId: company._id,
          ...member,
          photo: `https://via.placeholder.com/400x400/0ea5e9/ffffff?text=${encodeURIComponent(member.name.split(' ')[0])}`,
          status: 'active',
        });
      }
    }

    const createdTeam = await this.teamModel.insertMany(team);
    console.log(`✓ Created ${createdTeam.length} team members\n`);
    return createdTeam;
  }

  private async seedCareers(companies: any[]) {
    console.log('💼 Seeding careers...');
    const careers: any[] = [];
    const careerData = [
      {
        title: 'Senior Full Stack Developer',
        department: 'Engineering',
        type: 'full-time',
        location: 'Jakarta / Remote',
        description: 'Kami mencari Senior Full Stack Developer yang berpengalaman untuk bergabung dengan tim engineering kami. Anda akan bertanggung jawab mengembangkan dan memelihara aplikasi web modern.',
        requirements: [
          'Minimal 5 tahun pengalaman sebagai Full Stack Developer',
          'Expert dalam React, Node.js, dan database (SQL/NoSQL)',
          'Familiar dengan cloud platforms (AWS/GCP/Azure)',
          'Pemahaman yang kuat tentang software architecture',
          'Kemampuan komunikasi yang baik',
        ],
        responsibilities: [
          'Mengembangkan aplikasi web dengan teknologi modern',
          'Melakukan code review dan mentoring junior developers',
          'Berkolaborasi dengan tim product dan design',
          'Menulis technical documentation',
          'Participate in system architecture decisions',
        ],
        salaryRange: 'Rp 15.000.000 - Rp 25.000.000',
        status: 'active',
      },
      {
        title: 'UI/UX Designer',
        department: 'Design',
        type: 'full-time',
        location: 'Bandung / Hybrid',
        description: 'Kami mencari UI/UX Designer yang kreatif dan detail-oriented untuk menciptakan pengalaman pengguna yang luar biasa.',
        requirements: [
          'Minimal 3 tahun pengalaman dalam UI/UX design',
          'Mahir menggunakan Figma, Adobe XD, atau Sketch',
          'Portfolio yang menunjukkan design thinking process',
          'Pemahaman tentang user research dan usability testing',
          'Dapat bekerja dalam tim dan deadline',
        ],
        responsibilities: [
          'Mendesain interface yang user-friendly dan visually appealing',
          'Melakukan user research dan usability testing',
          'Membuat wireframes, mockups, dan prototypes',
          'Berkolaborasi dengan developers untuk implementasi',
          'Maintain design system dan guidelines',
        ],
        salaryRange: 'Rp 8.000.000 - Rp 15.000.000',
        status: 'active',
      },
      {
        title: 'Digital Marketing Specialist',
        department: 'Marketing',
        type: 'full-time',
        location: 'Surabaya / Hybrid',
        description: 'Kami mencari Digital Marketing Specialist yang passionate dan data-driven untuk menjalankan kampanye marketing kami.',
        requirements: [
          'Minimal 2 tahun pengalaman dalam digital marketing',
          'Familiar dengan Google Ads, Facebook Ads, dan SEO',
          'Kemampuan analisis data dan reporting',
          'Excellent copywriting skills',
          'Kreatif dan up-to-date dengan tren marketing',
        ],
        responsibilities: [
          'Merencanakan dan execute digital marketing campaigns',
          'Manage social media accounts',
          'Analisis performance dan optimization',
          'Content creation dan copywriting',
          'Email marketing dan automation',
        ],
        salaryRange: 'Rp 6.000.000 - Rp 12.000.000',
        status: 'active',
      },
      {
        title: 'Backend Developer',
        department: 'Engineering',
        type: 'full-time',
        location: 'Jakarta / Remote',
        description: 'Join our backend team to build scalable and reliable API services.',
        requirements: [
          'Minimal 3 tahun pengalaman sebagai Backend Developer',
          'Expert dalam Node.js, Python, atau Java',
          'Familiar dengan microservices architecture',
          'Pengalaman dengan database optimization',
          'Pemahaman tentang security best practices',
        ],
        responsibilities: [
          'Develop and maintain RESTful APIs',
          'Optimize database queries dan performance',
          'Implement security measures',
          'Write unit dan integration tests',
          'Collaborate dengan frontend team',
        ],
        salaryRange: 'Rp 12.000.000 - Rp 20.000.000',
        status: 'active',
      },
      {
        title: 'Mobile Developer (iOS/Android)',
        department: 'Engineering',
        type: 'full-time',
        location: 'Yogyakarta / Hybrid',
        description: 'Build amazing mobile experiences for millions of users.',
        requirements: [
          'Minimal 3 tahun pengalaman mobile development',
          'Expert dalam React Native atau Flutter',
          'Pemahaman tentang mobile UI/UX principles',
          'Experience dengan mobile app deployment',
          'Strong problem-solving skills',
        ],
        responsibilities: [
          'Develop mobile applications untuk iOS dan Android',
          'Implement responsive dan adaptive designs',
          'Optimize app performance',
          'Integrate dengan backend APIs',
          'Maintain code quality dan documentation',
        ],
        salaryRange: 'Rp 10.000.000 - Rp 18.000.000',
        status: 'active',
      },
      {
        title: 'DevOps Engineer',
        department: 'Engineering',
        type: 'full-time',
        location: 'Jakarta / Remote',
        description: 'Help us build and maintain robust infrastructure for our applications.',
        requirements: [
          'Minimal 3 tahun pengalaman sebagai DevOps Engineer',
          'Expert dalam Docker, Kubernetes, dan CI/CD',
          'Familiar dengan cloud platforms (AWS/GCP/Azure)',
          'Scripting skills (Bash, Python)',
          'Experience dengan monitoring tools',
        ],
        responsibilities: [
          'Manage cloud infrastructure dan deployment',
          'Implement CI/CD pipelines',
          'Monitor system performance dan availability',
          'Automate infrastructure tasks',
          'Ensure security dan compliance',
        ],
        salaryRange: 'Rp 13.000.000 - Rp 22.000.000',
        status: 'active',
      },
      {
        title: 'Product Manager',
        department: 'Product',
        type: 'full-time',
        location: 'Jakarta / Hybrid',
        description: 'Lead product development from ideation to launch.',
        requirements: [
          'Minimal 4 tahun pengalaman sebagai Product Manager',
          'Strong analytical dan problem-solving skills',
          'Excellent communication skills',
          'Experience dengan agile methodologies',
          'Technical background adalah plus',
        ],
        responsibilities: [
          'Define product vision dan roadmap',
          'Conduct user research dan market analysis',
          'Prioritize features based on impact',
          'Work closely dengan engineering dan design teams',
          'Track product metrics dan KPIs',
        ],
        salaryRange: 'Rp 15.000.000 - Rp 25.000.000',
        status: 'active',
      },
      {
        title: 'Quality Assurance Engineer',
        department: 'Engineering',
        type: 'full-time',
        location: 'Bandung / Hybrid',
        description: 'Ensure quality of our products through comprehensive testing.',
        requirements: [
          'Minimal 2 tahun pengalaman sebagai QA Engineer',
          'Familiar dengan test automation tools',
          'Understanding of software testing methodologies',
          'Experience dengan API testing',
          'Attention to detail',
        ],
        responsibilities: [
          'Create dan execute test plans',
          'Write automated tests',
          'Report dan track bugs',
          'Collaborate dengan development team',
          'Ensure quality standards are met',
        ],
        salaryRange: 'Rp 7.000.000 - Rp 13.000.000',
        status: 'active',
      },
    ];

    for (const company of companies) {
      for (const job of careerData) {
        careers.push({
          companyId: company._id,
          ...job,
        });
      }
    }

    const createdCareers = await this.careerModel.insertMany(careers);
    console.log(`✓ Created ${createdCareers.length} career opportunities\n`);
    return createdCareers;
  }

  private async seedAwards(companies: any[]) {
    console.log('🏆 Seeding awards...');
    const awards: any[] = [];
    const awardData = [
      {
        title: 'Best Digital Agency 2023',
        issuer: 'Indonesian Digital Association',
        description: 'Penghargaan untuk digital agency terbaik di Indonesia',
        year: 2023,
        order: 1,
      },
      {
        title: 'Innovation Excellence Award',
        issuer: 'Tech Innovation Forum',
        description: 'Penghargaan untuk inovasi teknologi terdepan',
        year: 2023,
        order: 2,
      },
      {
        title: 'Top Startup Company',
        issuer: 'Startup Indonesia',
        description: 'Masuk dalam daftar top 100 startup Indonesia',
        year: 2022,
        order: 3,
      },
      {
        title: 'Customer Choice Award',
        issuer: 'Business Review Magazine',
        description: 'Dipilih sebagai vendor pilihan customer',
        year: 2022,
        order: 4,
      },
      {
        title: 'ISO 9001:2015 Certification',
        issuer: 'International Organization for Standardization',
        description: 'Sertifikasi standar manajemen mutu internasional',
        year: 2023,
        order: 5,
      },
      {
        title: 'Best Workplace Award',
        issuer: 'HR Excellence Indonesia',
        description: 'Penghargaan untuk lingkungan kerja terbaik',
        year: 2023,
        order: 6,
      },
      {
        title: 'Tech Company of the Year',
        issuer: 'Indonesian Tech Awards',
        description: 'Perusahaan teknologi terbaik tahun ini',
        year: 2022,
        order: 7,
      },
      {
        title: 'Digital Innovation Award',
        issuer: 'Ministry of Communication and IT',
        description: 'Penghargaan inovasi digital dari pemerintah',
        year: 2022,
        order: 8,
      },
      {
        title: 'Best Mobile App Developer',
        issuer: 'Mobile Development Conference',
        description: 'Developer aplikasi mobile terbaik',
        year: 2021,
        order: 9,
      },
      {
        title: 'Green Office Certification',
        issuer: 'Environmental Council',
        description: 'Sertifikasi kantor ramah lingkungan',
        year: 2023,
        order: 10,
      },
    ];

    for (const company of companies) {
      for (const award of awardData) {
        awards.push({
          companyId: company._id,
          ...award,
          image: `https://via.placeholder.com/600x400/f59e0b/ffffff?text=${encodeURIComponent(award.title.substring(0, 20))}`,
          status: 'active',
        });
      }
    }

    const createdAwards = await this.awardModel.insertMany(awards);
    console.log(`✓ Created ${createdAwards.length} awards\n`);
    return createdAwards;
  }
}
