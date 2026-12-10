
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  Community,
  CommunityDocument,
} from './schemas/community.schema.js';

import {
  Membership,
  MembershipDocument,
} from './schemas/membership.schema.js';

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name)
    private readonly communityModel: Model<CommunityDocument>,

    @InjectModel(Membership.name)
    private readonly membershipModel: Model<MembershipDocument>,
  ) {}

  async findAll(search?: string): Promise<CommunityDocument[]> {
    if (!search) {
      return this.communityModel.find().exec();
    }

    return this.communityModel
      .find({ $text: { $search: search } })
      .exec();
  }

  async findOne(id: string): Promise<CommunityDocument> {
    const community = await this.communityModel.findById(id).exec();

    if (!community) {
      throw new NotFoundException(
        `Community with ID ${id} not found`,
      );
    }

    return community;
  }

  async create(data: {
    name: string;
    description: string;
    type: string;
    userId: string;
  }): Promise<CommunityDocument> {
    const slug = data.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    try {
      const community = new this.communityModel({
        name: data.name,
        description: data.description,
        type: data.type,
        slug,
        createdAt: new Date(),
      });

      const savedCommunity = await community.save();

      const adminMembership = new this.membershipModel({
        userId: data.userId,
        communityId: savedCommunity._id,
        role: 'admin',
      });

      await adminMembership.save();

      return savedCommunity;
    } catch (error: any) {
      if (error.code === 11000) {
        throw new ConflictException(
          'A community or membership with this value already exists',
        );
      }
      throw error;
    }
  }

  async addMember(
    communityId: string,
    userId: string,
  ): Promise<MembershipDocument> {
    await this.findOne(communityId);

    try {
      const membership = new this.membershipModel({
        userId,
        communityId,
        role: 'member',
      });

      return await membership.save();
    } catch (error: any) {
      if (error.code === 11000) {
        throw new ConflictException(
          'This user is already a member of the community',
        );
      }
      throw error;
    }
  }
}
