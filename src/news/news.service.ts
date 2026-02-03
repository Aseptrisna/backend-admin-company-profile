import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { News, NewsDocument } from './schemas/news.schema';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { FileUploadService } from '../file-upload/file-upload.service';

@Injectable()
export class NewsService {
  constructor(
    @InjectModel(News.name) private newsModel: Model<NewsDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(createNewsDto: CreateNewsDto, companyId: string) {
    const news = new this.newsModel({
      ...createNewsDto,
      companyId,
    });
    return news.save();
  }

  async findAll(companyId?: string, filters?: any) {
    const query: any = {};
    if (companyId) query.companyId = companyId;
    if (filters?.status) query.status = filters.status;
    if (filters?.category) query.category = filters.category;
    if (filters?.featured !== undefined) query.featured = filters.featured;

    const newsList = await this.newsModel
      .find(query)
      .populate('companyId')
      .sort({ publishedAt: -1, createdAt: -1 });

    return newsList.map(news => this.transformNewsResponse(news));
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const news = await this.newsModel.findOne(query).populate('companyId');
    if (!news) {
      throw new NotFoundException('News not found');
    }
    return this.transformNewsResponse(news);
  }

  async update(id: string, updateNewsDto: UpdateNewsDto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const news = await this.newsModel.findOneAndUpdate(
      query,
      updateNewsDto,
      { new: true },
    ).populate('companyId');

    if (!news) {
      throw new NotFoundException('News not found');
    }
    return this.transformNewsResponse(news);
  }

  async updateImage(id: string, file: Express.Multer.File, companyId?: string) {
    if (!file) {
      throw new NotFoundException('No file uploaded');
    }

    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const news = await this.newsModel.findOne(query);
    if (!news) {
      throw new NotFoundException('News not found');
    }

    // Delete old image if exists
    if (news.image) {
      await this.fileUploadService.deleteFile(news.image);
    }

    // Update with new image path
    news.image = file.path;
    await news.save();

    return this.transformNewsResponse(await news.populate('companyId'));
  }

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const news = await this.newsModel.findOne(query);
    if (!news) {
      throw new NotFoundException('News not found');
    }

    // Delete image file if exists
    if (news.image) {
      await this.fileUploadService.deleteFile(news.image);
    }

    await this.newsModel.findOneAndDelete(query);
    return { message: 'News deleted successfully' };
  }

  private transformNewsResponse(news: any) {
    const newsObj = news.toObject ? news.toObject() : news;
    return {
      ...newsObj,
      image: newsObj.image ? this.fileUploadService.getFileUrl(newsObj.image) : null,
    };
  }
}
