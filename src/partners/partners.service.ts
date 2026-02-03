import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Partner, PartnerDocument } from './schemas/partner.schema';
import { CreatePartnerDto } from './dto/create-partner.dto';
import { UpdatePartnerDto } from './dto/update-partner.dto';
import { FileUploadService } from '../file-upload/file-upload.service';

@Injectable()
export class PartnersService {
  constructor(
    @InjectModel(Partner.name) private partnerModel: Model<PartnerDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(createPartnerDto: CreatePartnerDto, companyId: string) {
    const partner = new this.partnerModel({
      ...createPartnerDto,
      companyId,
    });
    return partner.save();
  }

  async findAll(companyId?: string, filters?: any) {
    const query: any = {};
    if (companyId) query.companyId = companyId;
    if (filters?.status) query.status = filters.status;

    const partners = await this.partnerModel
      .find(query)
      .populate('companyId')
      .sort({ order: 1, createdAt: -1 });

    return partners.map(partner => this.transformPartnerResponse(partner));
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const partner = await this.partnerModel.findOne(query).populate('companyId');
    if (!partner) {
      throw new NotFoundException('Partner not found');
    }
    return this.transformPartnerResponse(partner);
  }

  async update(id: string, updatePartnerDto: UpdatePartnerDto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const partner = await this.partnerModel.findOneAndUpdate(
      query,
      updatePartnerDto,
      { new: true },
    ).populate('companyId');

    if (!partner) {
      throw new NotFoundException('Partner not found');
    }
    return this.transformPartnerResponse(partner);
  }

  async updateLogo(id: string, file: Express.Multer.File, companyId?: string) {
    if (!file) {
      throw new NotFoundException('No file uploaded');
    }

    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const partner = await this.partnerModel.findOne(query);
    if (!partner) {
      throw new NotFoundException('Partner not found');
    }

    // Delete old logo if exists
    if (partner.logo) {
      await this.fileUploadService.deleteFile(partner.logo);
    }

    // Update with new logo path
    partner.logo = file.path;
    await partner.save();

    return this.transformPartnerResponse(await partner.populate('companyId'));
  }

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const partner = await this.partnerModel.findOne(query);
    if (!partner) {
      throw new NotFoundException('Partner not found');
    }

    // Delete logo file if exists
    if (partner.logo) {
      await this.fileUploadService.deleteFile(partner.logo);
    }

    await this.partnerModel.findOneAndDelete(query);
    return { message: 'Partner deleted successfully' };
  }

  private transformPartnerResponse(partner: any) {
    const partnerObj = partner.toObject ? partner.toObject() : partner;
    return {
      ...partnerObj,
      logo: partnerObj.logo ? this.fileUploadService.getFileUrl(partnerObj.logo) : null,
    };
  }
}
