import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Theme, ThemeDocument } from './schemas/theme.schema';
import { CreateThemeDto } from './dto/create-theme.dto';
import { UpdateThemeDto } from './dto/update-theme.dto';

@Injectable()
export class ThemesService {
  constructor(
    @InjectModel(Theme.name) private themeModel: Model<ThemeDocument>,
  ) {}

  async create(createThemeDto: CreateThemeDto) {
    const theme = new this.themeModel(createThemeDto);
    return theme.save();
  }

  async findAll(filters?: any) {
    const query: any = {};
    if (filters?.isActive !== undefined) query.isActive = filters.isActive;

    return this.themeModel
      .find(query)
      .sort({ isDefault: -1, createdAt: -1 });
  }

  async findOne(id: string) {
    const theme = await this.themeModel.findById(id);
    if (!theme) {
      throw new NotFoundException('Theme not found');
    }
    return theme;
  }

  async update(id: string, updateThemeDto: UpdateThemeDto) {
    const theme = await this.themeModel.findByIdAndUpdate(
      id,
      updateThemeDto,
      { new: true },
    );

    if (!theme) {
      throw new NotFoundException('Theme not found');
    }
    return theme;
  }

  async remove(id: string) {
    const result = await this.themeModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Theme not found');
    }
    return { message: 'Theme deleted successfully' };
  }

  async findDefault() {
    return this.themeModel.findOne({ isDefault: true });
  }
}
