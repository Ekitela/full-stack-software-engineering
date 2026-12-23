
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import type { Connection, Model } from 'mongoose';

import {
  Community,
  CommunityDocument,
} from './schemas/community.schema.js';
import {
  Membership,
  MembershipDocument,
} from './schemas/membership.schema.js';
import {
  User,
  UserDocument,
} from '../users/schemas/user.schema.js';

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectConnection()
    private readonly connection: Connection,

    @InjectModel(Community.name)
    private readonly communityModel: Model<CommunityDocument>,

    @InjectModel(Membership.name)
    private readonly membershipModel: Model<MembershipDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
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

  private async ensureUserExists(userId: string): Promise<void> {
    const user = await this.userModel
      .findById(userId)
      .select('_id')
      .exec();

    if (!user) {
      throw new NotFoundException(
        `User with ID ${userId} not found`,
      );
    }
  }

  async create(data: {
    name: string;
    description: string;
    type: string;
    userId: string;
  }): Promise<CommunityDocument> {
    await this.ensureUserExists(data.userId);

    const slug = data.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const session = await this.connection.startSession();

    try {
      const savedCommunity = await session.withTransaction(
        async () => {
          const community = new this.communityModel({
            name: data.name,
            description: data.description,
            type: data.type,
            slug,
            createdAt: new Date(),
          });

          const saved = await community.save({ session });

          const adminMembership = new this.membershipModel({
            userId: data.userId,
            communityId: saved._id,
            role: 'admin',
          });

          await adminMembership.save({ session });

          return saved;
        },
      );

      if (!savedCommunity) {
        throw new Error('Community creation transaction did not complete');
      }

      return savedCommunity;
    } catch (error: any) {
      if (error.code === 11000) {
        throw new ConflictException(
          'A community or membership with this value already exists',
        );
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }

  async addMember(
    communityId: string,
    userId: string,
  ): Promise<MembershipDocument> {
    await this.findOne(communityId);
    await this.ensureUserExists(userId);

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
