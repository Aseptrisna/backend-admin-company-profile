# 📧 Gmail Email Setup Guide

## ✨ **Email Templates Updated!**

Semua email templates sekarang menggunakan:
- ✅ **Gmail Service** (tidak perlu SMTP config manual)
- ✅ **Beautiful HTML Templates** dengan gradient design
- ✅ **Bahasa Indonesia** untuk semua email
- ✅ **Emoji Icons** yang menarik
- ✅ **Responsive Design** (mobile-friendly)
- ✅ **Professional Styling** dengan modern look

---

## 🎨 **Email Templates Available:**

### 1. **Email Verification** ✉️
- Modern purple gradient header
- Clear call-to-action button
- Security notes
- Link alternatif

### 2. **Password Reset** 🔐
- Security-focused design
- 1 hour expiration warning
- Reset button prominent
- Safety instructions

### 3. **Welcome Email** 🎉
- Celebratory design
- Feature checklist
- Login button
- Support information

### 4. **Payment Approved** ✅
- Success gradient (blue/purple)
- Payment details
- Subscription activation info
- Dashboard button

### 5. **Payment Rejected** ❌
- Attention-grabbing red gradient
- Clear rejection reason
- Next steps guidance
- Resubmit button

### 6. **Subscription Active** 🎊
- Celebration design
- Subscription details
- Features list
- Start customizing button

---

## 🔧 **Gmail Setup Instructions**

### **Step 1: Enable 2-Factor Authentication**

1. Go to [Google Account](https://myaccount.google.com/)
2. Navigate to **Security**
3. Enable **2-Step Verification**

### **Step 2: Generate App Password**

1. Go to [App Passwords](https://myaccount.google.com/apppasswords)
2. Select app: **Mail**
3. Select device: **Other (Custom name)**
4. Enter name: **CompanyPro Backend**
5. Click **Generate**
6. Copy the **16-digit password** (format: xxxx xxxx xxxx xxxx)

### **Step 3: Update .env File**

```env
MAIL_USER=your-email@gmail.com
MAIL_PASSWORD=xxxx xxxx xxxx xxxx  # 16-digit App Password
FRONTEND_URL=http://localhost:5176
```

**IMPORTANT:** 
- ✅ Use App Password, NOT your regular Gmail password
- ✅ Remove spaces from App Password (or keep them, both work)
- ✅ Keep App Password secret and secure

---

## 📊 **MongoDB Schemas Updated**

Semua 17 schemas sekarang memiliki `versionKey: false`:

```typescript
@Schema({ timestamps: true, versionKey: false })
```

**Benefits:**
- ❌ Tidak ada `__v` field di documents
- ✅ Cleaner JSON responses
- ✅ Smaller document size
- ✅ Better API responses

**Updated Schemas:**
1. ✅ User
2. ✅ Company
3. ✅ Service
4. ✅ News
5. ✅ Portfolio
6. ✅ Gallery
7. ✅ Partner
8. ✅ Team
9. ✅ Career
10. ✅ Award
11. ✅ Theme
12. ✅ Subscription
13. ✅ Payment
14. ✅ PaymentAccount
15. ✅ WebsiteSetting
16. ✅ Menu

---

## 🧪 **Testing Emails**

### **Method 1: Via Swagger**

1. Start server: `npm run start:dev`
2. Open: http://localhost:3000/api/docs
3. Register new user
4. Check your Gmail inbox
5. Click verification link

### **Method 2: Via Code**

```typescript
// In any service
await this.emailService.sendVerificationEmail(
  'user@example.com',
  'verification-token-here',
  'John Doe'
);
```

---

## 📧 **Email Design Features**

### **Header:**
- Gradient background (purple → violet)
- White text with emojis
- Title + subtitle

### **Content:**
- Clean white background
- Readable typography
- Proper spacing
- Info boxes with highlights
- Clear call-to-action buttons

### **Button:**
- Gradient background
- Hover effect (lift animation)
- Box shadow for depth
- Large touch target (mobile-friendly)

### **Footer:**
- Company info
- Dividers for sections
- Social links
- Legal text
- Professional appearance

### **Responsive:**
- Max width: 600px
- Mobile-friendly padding
- Stacked layout on small screens
- Touch-friendly buttons

---

## ⚠️ **Important Notes**

### **Gmail Limits:**
- Free account: 500 emails/day
- G Suite: 2,000 emails/day
- Use rate limiting if needed

### **Best Practices:**
- ✅ Always use App Password, not regular password
- ✅ Keep App Password in .env (never commit)
- ✅ Test emails in development
- ✅ Monitor Gmail quota usage
- ✅ Have fallback email provider for production

### **Security:**
- ✅ App Password is more secure than regular password
- ✅ Can revoke App Password anytime
- ✅ Each app has separate password
- ✅ 2FA required for App Passwords

---

## 🚀 **Production Recommendations**

For production, consider:

1. **SendGrid** (100 emails/day free)
   - Better deliverability
   - Analytics & tracking
   - Templates management

2. **AWS SES** (62,000 emails/month free)
   - Scalable
   - Low cost
   - High deliverability

3. **Mailgun** (5,000 emails/month free)
   - Developer-friendly
   - Good documentation
   - Reliable

But for **development & testing**, Gmail works perfectly! 👍

---

## ✅ **Checklist**

- [x] Email service updated to Gmail
- [x] Beautiful HTML templates created
- [x] Indonesian language used
- [x] Responsive design implemented
- [x] All 17 schemas have versionKey: false
- [x] .env updated with Gmail config
- [x] Build successful
- [ ] Configure Gmail App Password
- [ ] Test email sending
- [ ] Verify email design in inbox

---

## 📝 **Example .env**

```env
# Database
MONGODB_URI=mongodb://localhost:27017/companypro_db

# JWT
JWT_SECRET=companypro-super-secret-key
JWT_EXPIRES_IN=7d

# Server
PORT=3000
CORS_ORIGIN=http://localhost:5176

# Gmail (REQUIRED)
MAIL_USER=yourname@gmail.com
MAIL_PASSWORD=abcd efgh ijkl mnop  # App Password
FRONTEND_URL=http://localhost:5176

# Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

---

**Updated:** 2026-02-03  
**Status:** ✅ COMPLETE  
**Email Service:** Gmail + Beautiful Templates  
**Schemas:** All updated with versionKey: false
