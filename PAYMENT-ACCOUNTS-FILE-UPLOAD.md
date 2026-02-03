# Payment Accounts Module - File Upload Implementation

## Summary
Updated the Payment Accounts module (`be-api-admin-compro/src/payment-accounts/`) to support file upload for the `qrCode` field, following the same pattern as the Services module.

## Changes Made

### 1. payment-accounts.module.ts
**Added import:**
- `FileUploadModule` from `../file-upload/file-upload.module`

**Updated imports array:**
```typescript
imports: [
  MongooseModule.forFeature([{ name: PaymentAccount.name, schema: PaymentAccountSchema }]),
  FileUploadModule
],
```

### 2. payment-accounts.controller.ts
**Added imports:**
- `UseInterceptors`, `UploadedFile` from `@nestjs/common`
- `ApiConsumes` from `@nestjs/swagger`
- `FileInterceptor` from `@nestjs/platform-express`
- `multerOptions` from `../file-upload/multer.config`

**Added endpoint:**
```typescript
@Post(':id/upload-qr')
@Roles('superadmin')
@UseInterceptors(FileInterceptor('qrCode', multerOptions))
@ApiOperation({ summary: 'Upload payment account QR code (SuperAdmin only)' })
@ApiConsumes('multipart/form-data')
@ApiResponse({ status: 200, description: 'QR code uploaded successfully' })
@ApiResponse({ status: 404, description: 'Payment account not found' })
uploadQrCode(
  @Param('id') id: string,
  @UploadedFile() file: Express.Multer.File,
) {
  return this.paymentAccountsService.updateQrCode(id, file);
}
```

### 3. payment-accounts.service.ts
**Added import:**
- `FileUploadService` from `../file-upload/file-upload.service`

**Injected FileUploadService:**
```typescript
constructor(
  @InjectModel(PaymentAccount.name) private paymentAccountModel: Model<PaymentAccountDocument>,
  private readonly fileUploadService: FileUploadService,
) {}
```

**Added method:**
```typescript
async updateQrCode(id: string, file: Express.Multer.File) {
  if (!file) {
    throw new NotFoundException('No file uploaded');
  }

  const paymentAccount = await this.paymentAccountModel.findById(id);
  if (!paymentAccount) {
    throw new NotFoundException('Payment account not found');
  }

  // Delete old QR code if exists
  if (paymentAccount.qrCode) {
    await this.fileUploadService.deleteFile(paymentAccount.qrCode);
  }

  // Update with new QR code path
  paymentAccount.qrCode = file.path;
  await paymentAccount.save();

  return this.transformPaymentAccountResponse(paymentAccount);
}
```

**Updated methods:**
- `findAll()` - Now applies `transformPaymentAccountResponse()` to all returned payment accounts
- `findOne()` - Now applies `transformPaymentAccountResponse()` to the returned payment account
- `findDefault()` - Now applies `transformPaymentAccountResponse()` to the returned payment account
- `update()` - Now applies `transformPaymentAccountResponse()` and includes file cleanup when qrCode is updated
- `remove()` - Now deletes the QR code file if it exists before deleting the payment account

**Added helper method:**
```typescript
private transformPaymentAccountResponse(paymentAccount: any) {
  const accountObj = paymentAccount.toObject ? paymentAccount.toObject() : paymentAccount;
  return {
    ...accountObj,
    qrCode: accountObj.qrCode ? this.fileUploadService.getFileUrl(accountObj.qrCode) : null,
  };
}
```

## Features Implemented

### 1. File Upload Endpoint
- **URL:** `POST /payment-accounts/:id/upload-qr`
- **Auth:** Requires JWT token and superadmin role
- **Field name:** `qrCode`
- **Validation:** Uses multerOptions (file type, size, etc.)
- **Allowed types:** JPEG, PNG, GIF, WebP, SVG, PDF
- **Max size:** 50MB

### 2. File Cleanup
- **On Update:** When uploading a new QR code, the old QR code file is automatically deleted
- **On Delete:** When deleting a payment account, the QR code file is automatically deleted
- **On Manual Update:** When updating the qrCode field via PATCH endpoint, old file is cleaned up

### 3. Response Transformation
- All endpoints now return full URLs for the `qrCode` field instead of file paths
- **Example:** `./uploads/payment-accounts/default/abc-123.png` → `/uploads/payment-accounts/default/abc-123.png`
- Handles cases where qrCode is null or undefined

## API Usage Examples

### Upload QR Code
```bash
curl -X POST \
  http://localhost:3000/payment-accounts/507f1f77bcf86cd799439011/upload-qr \
  -H 'Authorization: Bearer {superadmin_token}' \
  -F 'qrCode=@/path/to/qr-code.png'
```

### Get Payment Account (with QR URL)
```bash
curl -X GET \
  http://localhost:3000/payment-accounts/507f1f77bcf86cd799439011 \
  -H 'Authorization: Bearer {token}'
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "type": "e-wallet",
  "name": "GoPay",
  "accountNumber": "081234567890",
  "accountName": "Company Name",
  "qrCode": "/uploads/payment-accounts/default/abc-123.png",
  "isActive": true,
  "isDefault": true,
  "order": 0,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## File Storage Structure
Files are stored in: `./uploads/payment-accounts/default/`

Example:
```
uploads/
└── payment-accounts/
    └── default/
        ├── uuid1-timestamp1.png
        ├── uuid2-timestamp2.jpg
        └── uuid3-timestamp3.pdf
```

## Build Status
✅ **Build successful** - The implementation has been compiled and verified.

## Testing Checklist
- [ ] Test QR code upload with valid image
- [ ] Test QR code upload with invalid file type
- [ ] Test QR code upload with oversized file
- [ ] Test QR code upload replaces old file
- [ ] Test payment account deletion removes QR code file
- [ ] Test GET endpoints return full URLs
- [ ] Test authentication and authorization

## Notes
- Only SuperAdmin users can upload QR codes
- File validation is handled automatically by multerOptions
- Old files are automatically cleaned up to prevent storage waste
- The implementation follows the exact same pattern as the Services module
