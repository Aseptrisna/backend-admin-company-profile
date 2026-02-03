import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Career, CareerDocument } from './schemas/career.schema';
import { CreateCareerDto } from './dto/create-career.dto';
import { UpdateCareerDto } from './dto/update-career.dto';

@Injectable()
export class CareersService {
  constructor(
    @InjectModel(Career.name) private careerModel: Model<CareerDocument>,
  ) {}

  async create(createCareerDto: CreateCareerDto, companyId: string) {
    const career = new this.careerModel({
      ...createCareerDto,
      companyId,
    });
    return career.save();
  }

  async findAll(companyId?: string, filters?: any) {
    const query: any = {};
    if (companyId) query.companyId = companyId;
    if (filters?.status) query.status = filters.status;
    if (filters?.type) query.type = filters.type;
    if (filters?.department) query.department = filters.department;

    return this.careerModel
      .find(query)
      .populate('companyId')
      .sort({ createdAt: -1 });
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const career = await this.careerModel.findOne(query).populate('companyId');
    if (!career) {
      throw new NotFoundException('Career not found');
    }
    return career;
  }

  async update(id: string, updateCareerDto: UpdateCareerDto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const career = await this.careerModel.findOneAndUpdate(
      query,
      updateCareerDto,
      { new: true },
    ).populate('companyId');

    if (!career) {
      throw new NotFoundException('Career not found');
    }
    return career;
  }

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const result = await this.careerModel.findOneAndDelete(query);
    if (!result) {
      throw new NotFoundException('Career not found');
    }
    return { message: 'Career deleted successfully' };
  }
}
