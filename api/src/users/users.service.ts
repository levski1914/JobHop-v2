import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument, Profile, ProfileDocument } from '../schemas/user.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Profile.name) private profileModel: Model<ProfileDocument>,
  ) {}

  async createWithProfile(email: string, password: string, role: 'worker'|'employer', name: string) {
    const exists = await this.userModel.findOne({ email });
    if (exists) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.userModel.create({ email, passwordHash, role });
    await this.profileModel.create({
      userId: new Types.ObjectId(user._id),
      name,
    });
    return user;
  }

  findByEmail(email: string) {
    return this.userModel.findOne({ email });
  }

  async getProfile(userId: string) {
    const _id = new Types.ObjectId(userId);
    return this.profileModel.findOne({ userId: _id });
  }

  async updateProfile(
    userId: string,
    patch: Partial<{
      isStudentFullTime: boolean;
      insuredElsewhere: boolean;
      incomeTypeDefault: 'service_25_npr'|'authors_40_npr'|'agri_60_npr';
    }>
  ) {
    const _id = new Types.ObjectId(userId);
    const updated = await this.profileModel.findOneAndUpdate(
      { userId: _id },
      { $set: patch },
      { new: true }
    );
    if (!updated) throw new NotFoundException('Profile not found for user');
    return updated;
  }
}
