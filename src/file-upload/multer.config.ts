import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { existsSync, mkdirSync } from 'fs';
import { BadRequestException } from '@nestjs/common';

export const multerConfig = {
  storage: diskStorage({
    destination: (req: any, file: Express.Multer.File, cb: Function) => {
      // Extract module from route path (e.g., /team/:id/upload-photo -> team)
      const pathParts = req.route.path.split('/');
      const module = pathParts[1] || 'misc';
      
      // Get company ID from user or use 'default'
      const companyId = req.user?.companyId || 'default';
      
      // Create directory structure: uploads/{module}/{companyId}/
      const dir = `./uploads/${module}/${companyId}`;
      
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
      
      cb(null, dir);
    },
    filename: (req: any, file: Express.Multer.File, cb: Function) => {
      // Generate unique filename: {uuid}-{timestamp}.{extension}
      const uniqueName = `${uuidv4()}-${Date.now()}${extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
    files: 10, // Max 10 files per request (for gallery uploads)
  },
  fileFilter: (req: any, file: Express.Multer.File, cb: Function) => {
    // Allow only specific file types
    const allowedTypes = /jpeg|jpg|png|gif|webp|svg|pdf/i;
    const extension = extname(file.originalname).toLowerCase();
    const mimeType = file.mimetype;
    
    const isValidExtension = allowedTypes.test(extension);
    const isValidMimeType = /^(image\/(jpeg|png|gif|webp|svg\+xml)|application\/pdf)$/i.test(mimeType);
    
    if (isValidExtension && isValidMimeType) {
      cb(null, true);
    } else {
      cb(
        new BadRequestException(
          `Invalid file type. Allowed types: JPEG, PNG, GIF, WebP, SVG, PDF. Got: ${extension}`,
        ),
        false,
      );
    }
  },
};

// Configuration for single file upload
export const multerOptions = multerConfig;

// Configuration for multiple files upload
export const multerOptionsMultiple = {
  ...multerConfig,
  limits: {
    ...multerConfig.limits,
    files: 20, // Allow more files for galleries
  },
};
