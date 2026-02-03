import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Team, TeamDocument } from './schemas/team.schema';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { FileUploadService } from '../file-upload/file-upload.service';

@Injectable()
export class TeamService {
  constructor(
    @InjectModel(Team.name) private teamModel: Model<TeamDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(createTeamDto: CreateTeamDto, companyId: string) {
    const team = new this.teamModel({
      ...createTeamDto,
      companyId,
    });
    return team.save();
  }

  async findAll(companyId?: string, filters?: any) {
    const query: any = {};
    if (companyId) query.companyId = companyId;
    if (filters?.status) query.status = filters.status;

    const teams = await this.teamModel
      .find(query)
      .populate('companyId')
      .sort({ order: 1, createdAt: -1 });

    return teams.map(team => this.transformTeamResponse(team));
  }

  async findOne(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const team = await this.teamModel.findOne(query).populate('companyId');
    if (!team) {
      throw new NotFoundException('Team member not found');
    }
    return this.transformTeamResponse(team);
  }

  async update(id: string, updateTeamDto: UpdateTeamDto, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const team = await this.teamModel.findOneAndUpdate(
      query,
      updateTeamDto,
      { new: true },
    ).populate('companyId');

    if (!team) {
      throw new NotFoundException('Team member not found');
    }
    return this.transformTeamResponse(team);
  }

  async updatePhoto(id: string, file: Express.Multer.File, companyId?: string) {
    if (!file) {
      throw new NotFoundException('No file uploaded');
    }

    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const team = await this.teamModel.findOne(query);
    if (!team) {
      throw new NotFoundException('Team member not found');
    }

    // Delete old photo if exists
    if (team.photo) {
      await this.fileUploadService.deleteFile(team.photo);
    }

    // Update with new photo path
    team.photo = file.path;
    await team.save();

    return this.transformTeamResponse(await team.populate('companyId'));
  }

  async remove(id: string, companyId?: string) {
    const query: any = { _id: id };
    if (companyId) query.companyId = companyId;

    const team = await this.teamModel.findOne(query);
    if (!team) {
      throw new NotFoundException('Team member not found');
    }

    // Delete photo file if exists
    if (team.photo) {
      await this.fileUploadService.deleteFile(team.photo);
    }

    await this.teamModel.findOneAndDelete(query);
    return { message: 'Team member deleted successfully' };
  }

  private transformTeamResponse(team: any) {
    const teamObj = team.toObject ? team.toObject() : team;
    return {
      ...teamObj,
      photo: teamObj.photo ? this.fileUploadService.getFileUrl(teamObj.photo) : null,
    };
  }
}
