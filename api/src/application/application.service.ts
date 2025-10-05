import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Application } from '../schemas/application.schema';
import { CreateApplicationDto } from './dto/create-application.dto';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectModel(Application.name)
    private applicationModel: Model<Application>,
  ) {}

  async apply(jobId: string, candidateId: string) {
    const exists = await this.applicationModel.findOne({ jobId, candidateId });
    if (exists) throw new BadRequestException('Already applied');

    return this.applicationModel.create({
      jobId: new Types.ObjectId(jobId),
      candidateId: new Types.ObjectId(candidateId),
      status: 'applied',
    });
  }

  async findByJob(jobId: string) {
    return this.applicationModel
      .find({ jobId })
      .populate('candidateId', 'email profile')
      .exec();
  }

  async updateStatus(id: string, status: string) {
    const valid = [
      'applied',
      'accepted',
      'contract_generated',
      'completed',
      'paid',
      'rejected',
    ];
    if (!valid.includes(status))
      throw new BadRequestException('Invalid status');
    return this.applicationModel.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );
  }
}
