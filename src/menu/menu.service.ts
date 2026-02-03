import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Menu, MenuDocument } from './schemas/menu.schema';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';

@Injectable()
export class MenuService {
  constructor(
    @InjectModel(Menu.name) private menuModel: Model<MenuDocument>,
  ) {}

  async create(createMenuDto: CreateMenuDto, companyId: string) {
    const menu = new this.menuModel({
      ...createMenuDto,
      companyId,
    });
    return menu.save();
  }

  async findAll(companyId?: string, filters?: any) {
    const query: any = {};
    if (companyId) query.companyId = companyId;
    if (filters?.isVisible !== undefined) query.isVisible = filters.isVisible;

    return this.menuModel
      .find(query)
      .populate('companyId')
      .populate('parentId')
      .sort({ order: 1, createdAt: -1 });
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const menu = await this.menuModel
      .findOne(query)
      .populate('companyId')
      .populate('parentId');

    if (!menu) {
      throw new NotFoundException('Menu not found');
    }
    return menu;
  }

  async update(id: string, updateMenuDto: UpdateMenuDto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const menu = await this.menuModel.findOneAndUpdate(
      query,
      updateMenuDto,
      { new: true },
    ).populate('companyId')
      .populate('parentId');

    if (!menu) {
      throw new NotFoundException('Menu not found');
    }
    return menu;
  }

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const result = await this.menuModel.findOneAndDelete(query);
    if (!result) {
      throw new NotFoundException('Menu not found');
    }
    return { message: 'Menu deleted successfully' };
  }

  async buildMenuTree(companyId: string) {
    const menus = await this.menuModel
      .find({ companyId, isVisible: true })
      .sort({ order: 1 })
      .lean();

    const menuMap = new Map();
    const rootMenus: any[] = [];

    // First pass: create menu map
    menus.forEach(menu => {
      menuMap.set(menu._id.toString(), { ...menu, children: [] });
    });

    // Second pass: build tree structure
    menus.forEach(menu => {
      const menuItem = menuMap.get(menu._id.toString());
      if (menu.parentId) {
        const parent = menuMap.get(menu.parentId.toString());
        if (parent) {
          parent.children.push(menuItem);
        } else {
          rootMenus.push(menuItem);
        }
      } else {
        rootMenus.push(menuItem);
      }
    });

    return rootMenus;
  }
}
