# Companies Module - File Upload Implementation

## Summary
Updated the Companies module (`be-api-admin-compro/src/companies/`) to support file upload for the `logo` field, following the same pattern as the Services module.

## Changes Made

### 1. companies.controller.ts
**Added imports:**
- `UseInterceptors`, `UploadedFile` from `@nestjs/common`
- `ApiConsumes` from `@nestjs/swagger`
- `FileInterceptor` from `@nestjs/platform-express`
- `multerOptions` from `../file-upload/multer.config`

**Added endpoint:**
```typescript
@Post(':id/upload-logo')
@Roles('superadmin')
@UseInterceptors(FileInterceptor('logo', multerOptions))
@ApiOperation({ summary: 'Upload company logo (SuperAdmin only)' })
@ApiConsumes('multipart/form-data')
@ApiResponse({ status: 200, description: 'Logo uploaded successfully' })
@ApiResponse({ status: 404, description: 'Company not found' })
uploadLogo(
  @Param('id') id: string,
  @UploadedFile() file: Express.Multer.File,
) {
  return this.companiesService.updateLogo(id, file);
}
```

### 2. companies.service.ts
**Added import:**
- `FileUploadService` from `../file-upload/file-upload.service`

**Injected FileUploadService:**
```typescript
constructor(
  @InjectModel(Company.name) private companyModel: Model<CompanyDocument>,
  private readonly fileUploadService: FileUploadService,
) {}
```

**Added method:**
```typescript
async updateLogo(id: string, file: Express.Multer.File) {
  if (!file) {
    throw new NotFoundException('No file uploaded');
  }

  const company = await this.companyModel.findById(id);
  if (!company) {
    throw new NotFoundException('Company not found');
  }

  // Delete old logo if exists
  if (company.logo) {
    await this.fileUploadService.deleteFile(company.logo);
  }

  // Update with new logo path
  company.logo = file.path;
  await company.save();

  return this.transformCompanyResponse(await company.populate('currentSubscriptionId'));
}
```

**Updated methods:**
- `findAll()` - Now applies `transformCompanyResponse()` to all returned companies
- `findOne()` - Now applies `transformCompanyResponse()` to the returned company
- `findBySlug()` - Now applies `transformCompanyResponse()` to the returned company
- `update()` - Now applies `transformCompanyResponse()` to the returned company
- `remove()` - Now deletes the logo file if it exists before deleting the company

**Added helper method:**
```typescript
private transformCompanyResponse(company: any) {
  const companyObj = company.toObject ? company.toObject() : company;
  return {
    ...companyObj,
    logo: companyObj.logo ? this.fileUploadService.getFileUrl(companyObj.logo) : null,
  };
}
```

### 3. companies.module.ts
**Added import:**
- `FileUploadModule` from `../file-upload/file-upload.module`

**Updated imports array:**
```typescript
imports: [
  MongooseModule.forFeature([{ name: Company.name, schema: CompanySchema }]),
  FileUploadModule,
],
```

## Features Implemented

### 1. File Upload Endpoint
- **URL:** `POST /companies/:id/upload-logo`
- **Auth:** Requires JWT token and superadmin role
- **Field name:** `logo`
- **Validation:** Uses multerOptions (file type, size, etc.)

### 2. File Cleanup
- **On Update:** When uploading a new logo, the old logo file is automatically deleted
- **On Delete:** When deleting a company, the associated logo file is automatically deleted

### 3. URL Transformation
- All API responses now return full URLs for the `logo` field instead of file paths
- Handles cases where logo is `null` or doesn't exist
- Uses `FileUploadService.getFileUrl()` to transform paths to URLs

## API Usage

### Upload Logo
```bash
curl -X POST http://localhost:3000/companies/{companyId}/upload-logo \
  -H "Authorization: Bearer {superadmin_token}" \
  -F "logo=@/path/to/logo.png"
```

### Get Company (with transformed logo URL)
```bash
curl -X GET http://localhost:3000/companies/{companyId} \
  -H "Authorization: Bearer {superadmin_token}"
```

Response example:
```json
{
  "_id": "...",
  "name": "Acme Corporation",
  "slug": "acme-corp",
  "email": "contact@acme.com",
  "phone": "+1234567890",
  "address": "123 Main St, City",
  "logo": "/uploads/companies/logo-123456.png",
  "description": "...",
  "status": "active",
  "currentSubscriptionId": {...},
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## Build Status
✅ Build completed successfully with no errors or warnings

## Testing
To test the implementation:
1. Start the server: `npm run start:dev`
2. Authenticate as superadmin to get a token
3. Create or get a company ID
4. Upload a logo using the new endpoint
5. Verify the logo URL is returned in GET requests
6. Upload a new logo and verify the old one is deleted
7. Delete the company and verify the logo file is cleaned up

## Notes
- Only superadmin users can upload company logos
- The endpoint follows the same pattern as other file upload endpoints in the system
- File cleanup is automatic to prevent orphaned files in the uploads directory
- All responses with logo field now return full URLs for easy client-side usage
