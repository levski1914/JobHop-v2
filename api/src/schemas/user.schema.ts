import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type UserDocument = HydratedDocument<User>;
export type ProfileDocument = HydratedDocument<Profile>;

export type Role = 'worker' | 'employer' | 'admin';
export type VerificationStatus = 'pending' | 'verified' | 'rejected';
export type IncomeType = 'service_25_npr' | 'authors_40_npr' | 'agri_60_npr';

@Schema({ timestamps: true })
export class User {
  @Prop({ unique: true, lowercase: true, trim: true, required: true })
  email: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({
    type: String,
    enum: ['worker', 'employer', 'admin'],
    default: 'worker',
  })
  role: Role;
}
export const UserSchema = SchemaFactory.createForClass(User);

@Schema({ timestamps: true })
export class Profile {
  @Prop({ type: Types.ObjectId, ref: 'User', unique: true, required: true })
  userId: Types.ObjectId;

  @Prop({ required: true }) name: string;
  @Prop() phone?: string;
  @Prop() city?: string;
  @Prop() dob?: Date;

  @Prop({ default: false }) isStudentFullTime: boolean;
  @Prop({ default: false }) insuredElsewhere: boolean;
  @Prop({ default: true }) residencyBG: boolean;
  @Prop({
    type: String,
    enum: ['service_25_npr', 'authors_40_npr', 'agri_60_npr'],
    default: 'service_25_npr',
  })
  incomeTypeDefault: IncomeType;

  @Prop({
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending',
  })
  verificationStatus: VerificationStatus;

  @Prop() kycProviderRef?: string;
  @Prop() ibanMasked?: string;
}
export const ProfileSchema = SchemaFactory.createForClass(Profile);
