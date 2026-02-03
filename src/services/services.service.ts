import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Service, ServiceDocument } from './schemas/service.schema';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { FileUploadService } from '../file-upload/file-upload.service';

@Injectable()
export class ServicesService {
  constructor(
    @InjectModel(Service.name) private serviceModel: Model<ServiceDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(createServiceDto: CreateServiceDto, companyId: string) {
    const service = new this.serviceModel({
      ...createServiceDto,
      companyId,
    });
    return service.save();
  }

  async findAll(companyId?: string, filters?: any) {
    const query: any = {};
    if (companyId) query.companyId = companyId;
    if (filters?.status) query.status = filters.status;

    const services = await this.serviceModel
      .find(query)
      .populate('companyId')
      .sort({ order: 1, createdAt: -1 });

    return services.map(service => this.transformServiceResponse(service));
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const service = await this.serviceModel.findOne(query).populate('companyId');
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    return this.transformServiceResponse(service);
  }

  async update(id: string, updateServiceDto: UpdateServiceDto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const service = await this.serviceModel.findOneAndUpdate(
      query,
      updateServiceDto,
      { new: true },
    ).populate('companyId');

    if (!service) {
      throw new NotFoundException('Service not found');
    }
    return this.transformServiceResponse(service);
  }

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

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const service = await this.serviceModel.findOne(query);
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    // Delete image file if exists
    if (service.image) {
      await this.fileUploadService.deleteFile(service.image);
    }

    await this.serviceModel.findOneAndDelete(query);
    return { message: 'Service deleted successfully' };
  }

  private transformServiceResponse(service: any) {
    const serviceObj = service.toObject ? service.toObject() : service;
    return {
      ...serviceObj,
      image: serviceObj.image ? this.fileUploadService.getFileUrl(serviceObj.image) : null,
    };
  }
}
