import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Award, AwardDocument } from './schemas/award.schema';
import { CreateAwardDto } from './dto/create-award.dto';
import { UpdateAwardDto } from './dto/update-award.dto';
import { FileUploadService } from '../file-upload/file-upload.service';

@Injectable()
export class AwardsService {
  constructor(
    @InjectModel(Award.name) private awardModel: Model<AwardDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(createAwardDto: CreateAwardDto, companyId: string) {
    const award = new this.awardModel({
      ...createAwardDto,
      companyId,
    });
    return award.save();
  }

  async findAll(companyId?: string, filters?: any) {
    const query: any = {};
    if (companyId) query.companyId = companyId;
    if (filters?.status) query.status = filters.status;
    if (filters?.year) query.year = filters.year;

    const awards = await this.awardModel
      .find(query)
      .populate('companyId')
      .sort({ year: -1, order: 1 });

    return awards.map(award => this.transformAwardResponse(award));
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const award = await this.awardModel.findOne(query).populate('companyId');
    if (!award) {
      throw new NotFoundException('Award not found');
    }
    return this.transformAwardResponse(award);
  }

  async update(id: string, updateAwardDto: UpdateAwardDto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const award = await this.awardModel.findOneAndUpdate(
      query,
      updateAwardDto,
      { new: true },
    ).populate('companyId');

    if (!award) {
      throw new NotFoundException('Award not found');
    }
    return this.transformAwardResponse(award);
  }

  async updateImage(id: string, file: Express.Multer.File, companyId?: string) {
    if (!file) {
      throw new NotFoundException('No file uploaded');
    }

    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const award = await this.awardModel.findOne(query);
    if (!award) {
      throw new NotFoundException('Award not found');
    }

    // Delete old image if exists
    if (award.image) {
      await this.fileUploadService.deleteFile(award.image);
    }

    // Update with new image path
    award.image = file.path;
    await award.save();

    return this.transformAwardResponse(await award.populate('companyId'));
  }

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const award = await this.awardModel.findOne(query);
    if (!award) {
      throw new NotFoundException('Award not found');
    }

    // Delete image file if exists
    if (award.image) {
      await this.fileUploadService.deleteFile(award.image);
    }

    await this.awardModel.findOneAndDelete(query);
    return { message: 'Award deleted successfully' };
  }

  private transformAwardResponse(award: any) {
    const awardObj = award.toObject ? award.toObject() : award;
    return {
      ...awardObj,
      image: awardObj.image ? this.fileUploadService.getFileUrl(awardObj.image) : null,
    };
  }
}
