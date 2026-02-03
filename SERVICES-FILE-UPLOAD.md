# Services Module - File Upload Implementation

## Summary
Updated the Services module (`be-api-admin-compro/src/services/`) to support file upload for the `image` field, following the same pattern as the Team module.

## Changes Made

### 1. services.controller.ts
**Added imports:**
- `UseInterceptors`, `UploadedFile` from `@nestjs/common`
- `ApiConsumes` from `@nestjs/swagger`
- `FileInterceptor` from `@nestjs/platform-express`
- `multerOptions` from `../file-upload/multer.config`

**Added endpoint:**
```typescript
@Post(':id/upload-image')
@Roles('admin', 'superadmin')
@UseInterceptors(FileInterceptor('image', multerOptions))
@ApiOperation({ summary: 'Upload service image' })
@ApiConsumes('multipart/form-data')
@ApiResponse({ status: 200, description: 'Image uploaded successfully' })
@ApiResponse({ status: 404, description: 'Service not found' })
uploadImage(
  @Param('id') id: string,
  @UploadedFile() file: Express.Multer.File,
  @CurrentUser() user: any,
) {
  const companyId = user.role === 'admin' ? user.companyId : undefined;
  return this.servicesService.updateImage(id, file, companyId);
}
```

### 2. services.service.ts
**Added import:**
- `FileUploadService` from `../file-upload/file-upload.service`

**Injected FileUploadService:**
```typescript
constructor(
  @InjectModel(Service.name) private serviceModel: Model<ServiceDocument>,
  private readonly fileUploadService: FileUploadService,
) {}
```

**Added method:**
```typescript
async updateImage(id: string, file: Express.Multer.File, companyId?: string) {
  if (!file) {
    throw new NotFoundException('No file uploaded');
  }

  const query: any = { _id: id };
  if (companyId) query.companyId = companyId;

  const service = await this.serviceModel.findOne(query);
  if (!service) {
    throw new NotFoundException('Service not found');
  }

  // Delete old image if exists
  if (service.image) {
    await this.fileUploadService.deleteFile(service.image);
  }

  // Update with new image path
  service.image = file.path;
  await service.save();

  return this.transformServiceResponse(await service.populate('companyId'));
}
```

**Updated methods:**
- `findAll()` - Now applies `transformServiceResponse()` to all returned services
- `findOne()` - Now applies `transformServiceResponse()` to the returned service
- `update()` - Now applies `transformServiceResponse()` to the returned service
- `remove()` - Now deletes the image file if it exists before deleting the service

**Added helper method:**
```typescript
private transformServiceResponse(service: any) {
  const serviceObj = service.toObject ? service.toObject() : service;
  return {
    ...serviceObj,
    image: serviceObj.image ? this.fileUploadService.getFileUrl(serviceObj.image) : null,
  };
}
```

## Features Implemented

### 1. File Upload Endpoint
- **URL:** `POST /services/:id/upload-image`
- **Auth:** Requires JWT token and admin/superadmin role
- **Field name:** `image`
- **Validation:** Uses multerOptions (file type, size, etc.)

### 2. File Cleanup
- **On Update:** When uploading a new image, the old image file is automatically deleted
- **On Delete:** When deleting a service, the associated image file is automatically deleted

### 3. URL Transformation
- All API responses now return full URLs for the `image` field instead of file paths
- Handles cases where image is `null` or doesn't exist
- Uses `FileUploadService.getFileUrl()` to transform paths to URLs

## API Usage

### Upload Image
```bash
curl -X POST http://localhost:3000/services/{serviceId}/upload-image \
  -H "Authorization: Bearer {token}" \
  -F "image=@/path/to/image.jpg"
```

### Get Service (with transformed image URL)
```bash
curl -X GET http://localhost:3000/services/{serviceId} \
  -H "Authorization: Bearer {token}"
```

Response example:
```json
{
  "_id": "...",
  "title": "Web Development",
  "description": "...",
  "image": "/uploads/services/image-123456.jpg",
  "status": "active",
  ...
}
```

## Build Status
✅ Build completed successfully with no errors or warnings

## Testing
To test the implementation:
1. Start the server: `npm run start:dev`
2. Create or get a service ID
3. Upload an image using the new endpoint
4. Verify the image URL is returned in GET requests
5. Upload a new image and verify the old one is deleted
6. Delete the service and verify the image file is cleaned up
