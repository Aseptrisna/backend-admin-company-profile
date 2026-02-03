import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Portfolio, PortfolioDocument } from './schemas/portfolio.schema';
import { CreatePortfolioDto } from './dto/create-portfolio.dto';
import { UpdatePortfolioDto } from './dto/update-portfolio.dto';
import { FileUploadService } from '../file-upload/file-upload.service';

@Injectable()
export class PortfolioService {
  constructor(
    @InjectModel(Portfolio.name) private portfolioModel: Model<PortfolioDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(createPortfolioDto: CreatePortfolioDto, companyId: string) {
    const portfolio = new this.portfolioModel({
      ...createPortfolioDto,
      companyId,
    });
    return portfolio.save();
  }

  async findAll(companyId?: string, filters?: any) {
    const query: any = {};
    if (companyId) query.companyId = companyId;
    if (filters?.status) query.status = filters.status;
    if (filters?.category) query.category = filters.category;
    if (filters?.featured !== undefined) query.featured = filters.featured;

    const portfolios = await this.portfolioModel
      .find(query)
      .populate('companyId')
      .sort({ completedAt: -1, createdAt: -1 });

    return portfolios.map(portfolio => this.transformPortfolioResponse(portfolio));
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const portfolio = await this.portfolioModel.findOne(query).populate('companyId');
    if (!portfolio) {
      throw new NotFoundException('Portfolio not found');
    }
    return this.transformPortfolioResponse(portfolio);
  }

  async update(id: string, updatePortfolioDto: UpdatePortfolioDto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const portfolio = await this.portfolioModel.findOneAndUpdate(
      query,
      updatePortfolioDto,
      { new: true },
    ).populate('companyId');

    if (!portfolio) {
      throw new NotFoundException('Portfolio not found');
    }
    return this.transformPortfolioResponse(portfolio);
  }

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const portfolio = await this.portfolioModel.findOne(query);
    if (!portfolio) {
      throw new NotFoundException('Portfolio not found');
    }

    // Delete image file if exists
    if (portfolio.image) {
      await this.fileUploadService.deleteFile(portfolio.image);
    }

    // Delete all gallery images if exist
    if (portfolio.gallery && portfolio.gallery.length > 0) {
      await this.fileUploadService.deleteFiles(portfolio.gallery);
    }

    await this.portfolioModel.findOneAndDelete(query);
    return { message: 'Portfolio deleted successfully' };
  }

  async updateImage(id: string, file: Express.Multer.File, companyId?: string) {
    if (!file) {
      throw new NotFoundException('No file uploaded');
    }

    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const portfolio = await this.portfolioModel.findOne(query);
    if (!portfolio) {
      throw new NotFoundException('Portfolio not found');
    }

    // Delete old image if exists
    if (portfolio.image) {
      await this.fileUploadService.deleteFile(portfolio.image);
    }

    // Update with new image path
    portfolio.image = file.path;
    await portfolio.save();

    return this.transformPortfolioResponse(await portfolio.populate('companyId'));
  }

  async updateGallery(id: string, files: Express.Multer.File[], companyId?: string) {
    if (!files || files.length === 0) {
      throw new NotFoundException('No files uploaded');
    }

    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const portfolio = await this.portfolioModel.findOne(query);
    if (!portfolio) {
      throw new NotFoundException('Portfolio not found');
    }

    // Delete old gallery images if exist
    if (portfolio.gallery && portfolio.gallery.length > 0) {
      await this.fileUploadService.deleteFiles(portfolio.gallery);
    }

    // Update with new gallery paths
    portfolio.gallery = files.map(file => file.path);
    await portfolio.save();

    return this.transformPortfolioResponse(await portfolio.populate('companyId'));
  }

  private transformPortfolioResponse(portfolio: any) {
    const portfolioObj = portfolio.toObject ? portfolio.toObject() : portfolio;
    return {
      ...portfolioObj,
      image: portfolioObj.image ? this.fileUploadService.getFileUrl(portfolioObj.image) : null,
      gallery: portfolioObj.gallery ? portfolioObj.gallery.map(img => this.fileUploadService.getFileUrl(img)) : [],
    };
  }
}
