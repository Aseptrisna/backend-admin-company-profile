# Payment-Invoice Integration Enhancement

## Overview
Enhanced the Payment module to integrate with invoices and file upload functionality, including automatic receipt generation.

## Changes Made

### 1. Payment Schema Updates (`schemas/payment.schema.ts`)
Added new fields to the Payment schema:
- `invoiceId`: Reference to the Invoice document
- `receiptPath`: Path to the generated receipt PDF
- `verificationNotes`: Object containing verification details
  - `amountMatch`: Boolean indicating if payment matches invoice
  - `isDuplicate`: Boolean indicating duplicate payment detection
  - `warnings`: Array of warning messages

### 2. Payments Service Enhancements (`payments.service.ts`)

#### Dependencies Added
- `InvoicesService`: For invoice management
- `FileUploadService`: For file operations
- `PDFKit`: For receipt PDF generation
- `fs` and `path`: For file system operations

#### Updated Methods

**`create(createPaymentDto, companyId)`**
- Auto-generates an invoice when payment is created
- Links invoice to payment via `invoiceId` field
- Populates invoice with payment details
- Returns payment with populated invoice data

**`approve(id, userId)`**
- Marks associated invoice as paid
- Generates receipt PDF automatically
- Updates payment with receipt path
- Sends approval email to customer

**`findAll()` and `findOne()`**
- Now populates `invoiceId` field to include invoice data

#### New Methods

**`uploadProof(id, file, companyId?)`**
- Uploads payment proof file (image or PDF)
- Deletes old proof file if exists (cleanup)
- Stores relative file path in database
- Returns updated payment with all populated fields

**`verifyPayment(id)`**
- Checks if payment amount matches invoice total
- Detects duplicate payments (same company, subscription, amount within 7 days)
- Stores verification notes with warnings
- Returns payment with verification results

**`generateReceipt(payment)`**
- Creates professional receipt PDF using PDFKit
- Includes:
  - Company logo placeholder
  - Receipt number (based on invoice number)
  - Payment date and method
  - Customer details
  - Payment breakdown
  - Total amount paid
  - Thank you message
  - Footer with contact info
- Saves to `uploads/receipts/{companyId}/` directory
- Returns relative file path

**Helper Methods**
- `formatDate(date)`: Formats date as "DD Month YYYY"
- `formatAmount(amount)`: Formats number with thousand separators
- `formatPaymentMethod(method)`: Converts payment method code to readable text

### 3. Payments Controller Updates (`payments.controller.ts`)

#### New Imports
- `UseInterceptors`, `UploadedFile`, `BadRequestException` from `@nestjs/common`
- `FileInterceptor` from `@nestjs/platform-express`
- `diskStorage` from `multer`
- `extname` from `path`

#### New Endpoints

**`POST /payments/:id/upload-proof`**
- Role: admin, superadmin
- Upload payment proof file
- Accepts: JPG, JPEG, PNG, PDF (max 5MB)
- File stored in `uploads/payment-proofs/`
- Unique filename: `proof-{timestamp}-{random}.{ext}`
- Returns: Updated payment object

**`POST /payments/:id/verify`**
- Role: superadmin only
- Verifies payment against invoice
- Checks for duplicates
- Returns: Payment with verification notes

### 4. Module Configuration (`payments.module.ts`)
- Imported `InvoicesModule` for invoice operations
- Imported `FileUploadModule` for file management

## Payment Flow

### 1. Create Payment
```
User creates payment → Auto-generates invoice → Links invoice to payment
```

### 2. Upload Proof
```
User uploads proof → File saved to disk → Path stored in database → Old file deleted (if exists)
```

### 3. Verify Payment (Optional)
```
SuperAdmin verifies → Checks amount match → Checks for duplicates → Stores warnings
```

### 4. Approve Payment
```
SuperAdmin approves → Invoice marked as paid → Receipt PDF generated → Email sent
```

## API Endpoints

### Upload Payment Proof
```http
POST /payments/:id/upload-proof
Authorization: Bearer {token}
Content-Type: multipart/form-data

Body:
- file: [binary file] (JPG, JPEG, PNG, or PDF, max 5MB)
```

### Verify Payment
```http
POST /payments/:id/verify
Authorization: Bearer {token}
```

### Existing Endpoints Enhanced
All existing endpoints now return invoice data when available:
- `GET /payments` - Returns payments with invoice info
- `GET /payments/:id` - Returns payment with full invoice details
- `POST /payments` - Creates payment and auto-generates invoice

## File Structure

```
uploads/
├── payment-proofs/          # Payment proof uploads
│   └── proof-{timestamp}-{random}.{ext}
├── receipts/               # Generated receipts
│   └── {companyId}/
│       └── RCP-{year}{month}-{sequence}.pdf
└── invoices/              # Generated invoices (from InvoicesModule)
    └── {companyId}/
        └── INV-{year}{month}-{sequence}.pdf
```

## Receipt PDF Features

- Professional layout with A4 size
- Company branding section
- Receipt details box
- Customer information
- Payment details table
- Total amount prominently displayed
- Thank you message
- Auto-generated footer
- Computer-generated disclaimer

## Verification Logic

### Amount Match Check
- Compares payment amount with invoice total
- Warns if mismatch detected

### Duplicate Detection
- Searches for similar payments:
  - Same company and subscription
  - Same amount
  - Within last 7 days
  - Status: pending or approved
- Counts and reports duplicates

## Error Handling

- File upload validation (type and size)
- Missing file handling
- Old file cleanup on new upload
- PDF generation error catching
- Invoice creation error logging
- Email sending error logging

## Build Status

✅ Build successful - No TypeScript errors

## Testing Recommendations

1. **Create Payment Test**
   - Verify invoice auto-generation
   - Check invoice linkage

2. **Upload Proof Test**
   - Test with valid file types
   - Test file size limits
   - Verify old file deletion

3. **Verification Test**
   - Test amount mismatch detection
   - Test duplicate detection

4. **Approval Test**
   - Verify invoice marked as paid
   - Check receipt PDF generation
   - Verify email delivery

## Future Enhancements

- Add logo image to receipt PDF
- Support multiple payment proofs
- Add receipt email attachment
- Implement receipt download endpoint
- Add payment analytics with invoice data
- Support partial payments with multiple invoices
