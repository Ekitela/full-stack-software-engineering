
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ _id: false })
export class UserProfile {
  @Prop()
  bio?: string;

  @Prop()
  location?: string;

  @Prop()
  avatarUrl?: string;
}

export const UserProfileSchema =
  SchemaFactory.createForClass(UserProfile);

@Schema({ _id: false })
export class UserSkill {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  level?: string;
}

export const UserSkillSchema =
  SchemaFactory.createForClass(UserSkill);

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ type: UserProfileSchema, default: () => ({}) })
  profile: UserProfile;

  @Prop({ type: [UserSkillSchema], default: [] })
  skills: UserSkill[];
}

export type UserDocument = HydratedDocument<User>;

export const UserSchema = SchemaFactory.createForClass(User);

