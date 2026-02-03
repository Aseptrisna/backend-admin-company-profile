import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { existsSync, unlinkSync, statSync } from 'fs';
import { join } from 'path';
import * as sharp from 'sharp';

@Injectable()
export class FileUploadService {
  private readonly logger = new Logger(FileUploadService.name);

  /**
   * Get full file URL from file path
   */
  getFileUrl(filePath: string): string | null {
    if (!filePath) return null;
    
    // If already a full URL, return as is
    if (filePath.startsWith('http')) {
      return filePath;
    }
    
    // Convert path to URL (remove leading ./ or .\)
    const cleanPath = filePath.replace(/^\.?[\\\/]/, '');
    return `/${cleanPath.replace(/\\/g, '/')}`;
  }

  /**
   * Delete a file from the filesystem
   */
  async deleteFile(filePath: string): Promise<boolean> {
    if (!filePath) {
      return false;
    }

    try {
      // Convert URL to file path if needed
      let actualPath = filePath;
      
      if (filePath.startsWith('/uploads/')) {
        actualPath = `.${filePath}`;
      }
      
      // Convert forward slashes to backslashes for Windows
      actualPath = actualPath.replace(/\//g, '\\');

      if (existsSync(actualPath)) {
        unlinkSync(actualPath);
        this.logger.log(`File deleted: ${actualPath}`);
        return true;
      } else {
        this.logger.warn(`File not found for deletion: ${actualPath}`);
        return false;
      }
    } catch (error) {
      this.logger.error(`Error deleting file: ${filePath}`, error.stack);
      return false;
    }
  }

  /**
   * Delete multiple files
   */
  async deleteFiles(filePaths: string[]): Promise<number> {
    if (!filePaths || filePaths.length === 0) {
      return 0;
    }

    let deletedCount = 0;
    for (const filePath of filePaths) {
      const deleted = await this.deleteFile(filePath);
      if (deleted) deletedCount++;
    }

    this.logger.log(`Deleted ${deletedCount} of ${filePaths.length} files`);
    return deletedCount;
  }

  /**
   * Get file size in bytes
   */
  getFileSize(filePath: string): number {
    try {
      if (filePath.startsWith('/uploads/')) {
        filePath = `.${filePath}`;
      }
      filePath = filePath.replace(/\//g, '\\');

      if (existsSync(filePath)) {
        const stats = statSync(filePath);
        return stats.size;
      }
      return 0;
    } catch (error) {
      this.logger.error(`Error getting file size: ${filePath}`, error.stack);
      return 0;
    }
  }

  /**
   * Check if file exists
   */
  fileExists(filePath: string): boolean {
    if (!filePath) return false;

    try {
      if (filePath.startsWith('/uploads/')) {
        filePath = `.${filePath}`;
      }
      filePath = filePath.replace(/\//g, '\\');
      return existsSync(filePath);
    } catch (error) {
      return false;
    }
  }

  /**
   * Optimize image (resize and compress)
   */
  async optimizeImage(
    filePath: string,
    options?: {
      maxWidth?: number;
      maxHeight?: number;
      quality?: number;
    },
  ): Promise<void> {
    const { maxWidth = 1920, maxHeight = 1080, quality = 85 } = options || {};

    try {
      if (filePath.startsWith('/uploads/')) {
        filePath = `.${filePath}`;
      }
      filePath = filePath.replace(/\//g, '\\');

      if (!existsSync(filePath)) {
        throw new NotFoundException(`File not found: ${filePath}`);
      }

      // Only optimize images, not PDFs
      const ext = filePath.toLowerCase();
      if (!ext.match(/\.(jpg|jpeg|png|webp|gif)$/)) {
        return;
      }

      await sharp(filePath)
        .resize(maxWidth, maxHeight, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .jpeg({ quality, mozjpeg: true })
        .png({ quality, compressionLevel: 9 })
        .webp({ quality })
        .toFile(`${filePath}.optimized`);

      // Replace original with optimized
      unlinkSync(filePath);
      require('fs').renameSync(`${filePath}.optimized`, filePath);

      this.logger.log(`Image optimized: ${filePath}`);
    } catch (error) {
      this.logger.error(`Error optimizing image: ${filePath}`, error.stack);
      throw error;
    }
  }

  /**
   * Generate thumbnail
   */
  async generateThumbnail(
    filePath: string,
    width: number = 200,
    height: number = 200,
  ): Promise<string | null> {
    try {
      if (filePath.startsWith('/uploads/')) {
        filePath = `.${filePath}`;
      }
      filePath = filePath.replace(/\//g, '\\');

      if (!existsSync(filePath)) {
        throw new NotFoundException(`File not found: ${filePath}`);
      }

      const ext = this.extname(filePath);
      const thumbnailPath = filePath.replace(ext, `_thumb${ext}`);

      await sharp(filePath)
        .resize(width, height, {
          fit: 'cover',
          position: 'center',
        })
        .toFile(thumbnailPath);

      this.logger.log(`Thumbnail generated: ${thumbnailPath}`);
      return this.getFileUrl(thumbnailPath);
    } catch (error) {
      this.logger.error(`Error generating thumbnail: ${filePath}`, error.stack);
      throw error;
    }
  }

  /**
   * Validate file before processing
   */
  validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new Error('No file uploaded');
    }

    // Additional validation can be added here
    // e.g., virus scanning, content inspection, etc.
  }

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  private extname(filePath: string): string {
    const match = filePath.match(/\.[^.]+$/);
    return match ? match[0] : '';
  }
}
