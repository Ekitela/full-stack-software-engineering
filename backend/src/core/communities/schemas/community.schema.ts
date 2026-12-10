
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CommunityDocument = HydratedDocument<Community>;

@Schema({ timestamps: false })
export class Community {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ required: true, trim: true })
  type: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ default: Date.now })
  createdAt: Date;
}

export const CommunitySchema = SchemaFactory.createForClass(Community);

CommunitySchema.index({ name: 'text' });

