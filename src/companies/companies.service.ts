import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Company, CompanyDocument } from './schemas/company.schema';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { FileUploadService } from '../file-upload/file-upload.service';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectModel(Company.name) private companyModel: Model<CompanyDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(createCompanyDto: CreateCompanyDto) {
    // Check if slug exists
    const existingCompany = await this.companyModel.findOne({ slug: createCompanyDto.slug });
    if (existingCompany) {
      throw new ConflictException('Company slug already exists');
    }

    const company = new this.companyModel(createCompanyDto);
    return company.save();
  }

  async findAll(filters?: any) {
    const query: any = {};
    if (filters?.status) query.status = filters.status;

    const companies = await this.companyModel
      .find(query)
      .populate('currentSubscriptionId')
      .sort({ createdAt: -1 });

    return companies.map(company => this.transformCompanyResponse(company));
  }

  async findOne(id: string, user?: any) {
    const company = await this.companyModel
      .findById(id)
      .populate('currentSubscriptionId');

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    // Admin can only access their own company
    if (user && user.role === 'admin' && user.companyId.toString() !== id) {
      throw new ForbiddenException('You can only access your own company');
    }

    return this.transformCompanyResponse(company);
  }

  async findBySlug(slug: string) {
    const company = await this.companyModel
      .findOne({ slug })
      .populate('currentSubscriptionId');

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return this.transformCompanyResponse(company);
  }

  async update(id: string, updateCompanyDto: UpdateCompanyDto, user?: any) {
    // Admin can only update their own company
    if (user && user.role === 'admin' && user.companyId.toString() !== id) {
      throw new ForbiddenException('You can only update your own company');
    }

    // Check if slug is being updated and if it exists
    if (updateCompanyDto.slug) {
      const existingCompany = await this.companyModel.findOne({
        slug: updateCompanyDto.slug,
        _id: { $ne: id },
      });
      if (existingCompany) {
        throw new ConflictException('Company slug already exists');
      }
    }

    const company = await this.companyModel
      .findByIdAndUpdate(id, updateCompanyDto, { new: true })
      .populate('currentSubscriptionId');

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return this.transformCompanyResponse(company);
  }

  async remove(id: string) {
    const company = await this.companyModel.findById(id);
    if (!company) {
      throw new NotFoundException('Company not found');
    }

    // Delete logo file if exists
    if (company.logo) {
      await this.fileUploadService.deleteFile(company.logo);
    }

    await this.companyModel.findByIdAndDelete(id);
    return { message: 'Company deleted successfully' };
  }

  async updateLogo(id: string, file: Express.Multer.File, user?: any) {
    if (!file) {
      throw new NotFoundException('No file uploaded');
    }

    const company = await this.companyModel.findById(id);
    if (!company) {
      throw new NotFoundException('Company not found');
    }

    // Admin can only update their own company
    if (user && user.role === 'admin' && user.companyId.toString() !== id) {
      throw new ForbiddenException('You can only update your own company logo');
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

  private transformCompanyResponse(company: any) {
    const companyObj = company.toObject ? company.toObject() : company;
    return {
      ...companyObj,
      logo: companyObj.logo ? this.fileUploadService.getFileUrl(companyObj.logo) : null,
    };
  }

  async getStatistics() {
    const total = await this.companyModel.countDocuments();
    const active = await this.companyModel.countDocuments({ status: 'active' });
    const inactive = await this.companyModel.countDocuments({ status: 'inactive' });
    const suspended = await this.companyModel.countDocuments({ status: 'suspended' });

    return { total, active, inactive, suspended };
  }
}
