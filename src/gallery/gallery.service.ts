import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Gallery, GalleryDocument } from './schemas/gallery.schema';
import { CreateGalleryDto } from './dto/create-gallery.dto';
import { UpdateGalleryDto } from './dto/update-gallery.dto';
import { FileUploadService } from '../file-upload/file-upload.service';

@Injectable()
export class GalleryService {
  constructor(
    @InjectModel(Gallery.name) private galleryModel: Model<GalleryDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(createGalleryDto: CreateGalleryDto, companyId: string) {
    const gallery = new this.galleryModel({
      ...createGalleryDto,
      companyId,
    });
    return gallery.save();
  }

  async findAll(companyId?: string, filters?: any) {
    const query: any = {};
    if (companyId) query.companyId = companyId;
    if (filters?.status) query.status = filters.status;
    if (filters?.category) query.category = filters.category;

    const galleries = await this.galleryModel
      .find(query)
      .populate('companyId')
      .sort({ order: 1, createdAt: -1 });

    return galleries.map(gallery => this.transformGalleryResponse(gallery));
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const gallery = await this.galleryModel.findOne(query).populate('companyId');
    if (!gallery) {
      throw new NotFoundException('Gallery not found');
    }
    return this.transformGalleryResponse(gallery);
  }

  async update(id: string, updateGalleryDto: UpdateGalleryDto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const gallery = await this.galleryModel.findOneAndUpdate(
      query,
      updateGalleryDto,
      { new: true },
    ).populate('companyId');

    if (!gallery) {
      throw new NotFoundException('Gallery not found');
    }
    return this.transformGalleryResponse(gallery);
  }

  async updateImage(id: string, file: Express.Multer.File, companyId?: string) {
    if (!file) {
      throw new NotFoundException('No file uploaded');
    }

    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const gallery = await this.galleryModel.findOne(query);
    if (!gallery) {
      throw new NotFoundException('Gallery not found');
    }

    // Delete old image if exists
    if (gallery.image) {
      await this.fileUploadService.deleteFile(gallery.image);
    }

    // Update with new image path
    gallery.image = file.path;
    await gallery.save();

    return this.transformGalleryResponse(await gallery.populate('companyId'));
  }

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const gallery = await this.galleryModel.findOne(query);
    if (!gallery) {
      throw new NotFoundException('Gallery not found');
    }

    // Delete image file if exists
    if (gallery.image) {
      await this.fileUploadService.deleteFile(gallery.image);
    }

    await this.galleryModel.findOneAndDelete(query);
    return { message: 'Gallery deleted successfully' };
  }

  private transformGalleryResponse(gallery: any) {
    const galleryObj = gallery.toObject ? gallery.toObject() : gallery;
    return {
      ...galleryObj,
      image: galleryObj.image ? this.fileUploadService.getFileUrl(galleryObj.image) : null,
    };
  }
}
