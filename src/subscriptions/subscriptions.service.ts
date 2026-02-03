import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Subscription, SubscriptionDocument } from './schemas/subscription.schema';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectModel(Subscription.name) private subscriptionModel: Model<SubscriptionDocument>,
  ) {}

  async create(createSubscriptionDto: CreateSubscriptionDto, companyId: string) {
    const subscription = new this.subscriptionModel({
      ...createSubscriptionDto,
      companyId,
    });
    return subscription.save();
  }

  async findAll(companyId?: string, filters?: any) {
    const query: any = {};
    if (companyId) query.companyId = companyId;
    if (filters?.status) query.status = filters.status;
    if (filters?.plan) query.plan = filters.plan;

    return this.subscriptionModel
      .find(query)
      .populate('companyId')
      .sort({ createdAt: -1 });
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const subscription = await this.subscriptionModel.findOne(query).populate('companyId');
    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }
    return subscription;
  }

  async findActiveByCompany(companyId: string) {
    return this.subscriptionModel.findOne({
      companyId,
      status: 'active',
    }).populate('companyId');
  }

  async update(id: string, updateSubscriptionDto: UpdateSubscriptionDto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const subscription = await this.subscriptionModel.findOneAndUpdate(
      query,
      updateSubscriptionDto,
      { new: true },
    ).populate('companyId');

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }
    return subscription;
  }

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const result = await this.subscriptionModel.findOneAndDelete(query);
    if (!result) {
      throw new NotFoundException('Subscription not found');
    }
    return { message: 'Subscription deleted successfully' };
  }
}
