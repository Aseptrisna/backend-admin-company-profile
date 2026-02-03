import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WebsiteSetting, WebsiteSettingDocument } from './schemas/website-setting.schema';
import { CreateWebsiteSettingDto } from './dto/create-website-setting.dto';
import { UpdateWebsiteSettingDto } from './dto/update-website-setting.dto';
import { FileUploadService } from '../file-upload/file-upload.service';

@Injectable()
export class WebsiteSettingsService {
  constructor(
    @InjectModel(WebsiteSetting.name) private websiteSettingModel: Model<WebsiteSettingDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(createWebsiteSettingDto: CreateWebsiteSettingDto, companyId: string) {
    const websiteSetting = new this.websiteSettingModel({
      ...createWebsiteSettingDto,
      companyId,
    });
    return websiteSetting.save();
  }

  async findAll(companyId?: string) {
    const query: any = {};
    if (companyId) query.companyId = companyId;

    const settings = await this.websiteSettingModel
      .find(query)
      .populate('companyId')
      .populate('themeId');

    return settings.map(setting => this.transformSettingResponse(setting));
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const websiteSetting = await this.websiteSettingModel
      .findOne(query)
      .populate('companyId')
      .populate('themeId');

    if (!websiteSetting) {
      throw new NotFoundException('Website setting not found');
    }
    return this.transformSettingResponse(websiteSetting);
  }

  async findByCompany(companyId: string) {
    let websiteSetting = await this.websiteSettingModel
      .findOne({ companyId })
      .populate('companyId')
      .populate('themeId');

    if (!websiteSetting) {
      // Auto-create default settings
      websiteSetting = new this.websiteSettingModel({
        companyId,
        siteTitle: 'My Company Website',
        siteTagline: 'Welcome to our website',
        defaultDomain: `company-${Date.now()}.companypro.com`,
        domainStatus: 'not_configured',
        sslEnabled: false,
        contactInfo: {
          phone: '',
          email: '',
          address: '',
        },
      });
      await websiteSetting.save();
      await websiteSetting.populate('companyId');
    }

    return this.transformSettingResponse(websiteSetting);
  }

  async update(id: string, updateWebsiteSettingDto: UpdateWebsiteSettingDto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const websiteSetting = await this.websiteSettingModel.findOneAndUpdate(
      query,
      updateWebsiteSettingDto,
      { new: true },
    ).populate('companyId')
      .populate('themeId');

    if (!websiteSetting) {
      throw new NotFoundException('Website setting not found');
    }
    return this.transformSettingResponse(websiteSetting);
  }

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const websiteSetting = await this.websiteSettingModel.findOne(query);
    if (!websiteSetting) {
      throw new NotFoundException('Website setting not found');
    }

    // Delete logo file if exists
    if (websiteSetting.logo) {
      await this.fileUploadService.deleteFile(websiteSetting.logo);
    }

    // Delete favicon file if exists
    if (websiteSetting.favicon) {
      await this.fileUploadService.deleteFile(websiteSetting.favicon);
    }

    await this.websiteSettingModel.findOneAndDelete(query);
    return { message: 'Website setting deleted successfully' };
  }

  async updateLogo(id: string, file: Express.Multer.File, companyId?: string) {
    if (!file) {
      throw new NotFoundException('No file uploaded');
    }

    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const websiteSetting = await this.websiteSettingModel.findOne(query);
    if (!websiteSetting) {
      throw new NotFoundException('Website setting not found');
    }

    // Delete old logo if exists
    if (websiteSetting.logo) {
      await this.fileUploadService.deleteFile(websiteSetting.logo);
    }

    // Update with new logo path
    websiteSetting.logo = file.path;
    await websiteSetting.save();

    return this.transformSettingResponse(
      await websiteSetting.populate('companyId').then(doc => doc.populate('themeId'))
    );
  }

  async updateFavicon(id: string, file: Express.Multer.File, companyId?: string) {
    if (!file) {
      throw new NotFoundException('No file uploaded');
    }

    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const websiteSetting = await this.websiteSettingModel.findOne(query);
    if (!websiteSetting) {
      throw new NotFoundException('Website setting not found');
    }

    // Delete old favicon if exists
    if (websiteSetting.favicon) {
      await this.fileUploadService.deleteFile(websiteSetting.favicon);
    }

    // Update with new favicon path
    websiteSetting.favicon = file.path;
    await websiteSetting.save();

    return this.transformSettingResponse(
      await websiteSetting.populate('companyId').then(doc => doc.populate('themeId'))
    );
  }

  private transformSettingResponse(setting: any) {
    const settingObj = setting.toObject ? setting.toObject() : setting;
    return {
      ...settingObj,
      logo: settingObj.logo ? this.fileUploadService.getFileUrl(settingObj.logo) : null,
      favicon: settingObj.favicon ? this.fileUploadService.getFileUrl(settingObj.favicon) : null,
    };
  }
}
