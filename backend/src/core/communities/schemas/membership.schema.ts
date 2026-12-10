import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type MembershipDocument = HydratedDocument<Membership>;

@Schema({ timestamps: false })
export class Membership {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
  })
  userId: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Community',
    required: true,
  })
  communityId: Types.ObjectId;

  @Prop({
    required: true,
    enum: ['admin', 'member'],
    default: 'member',
  })
  role: string;

  @Prop({ default: Date.now })
  joinedAt: Date;
}

export const MembershipSchema =
  SchemaFactory.createForClass(Membership);

MembershipSchema.index(
  { userId: 1, communityId: 1 },
  { unique: true },
);
