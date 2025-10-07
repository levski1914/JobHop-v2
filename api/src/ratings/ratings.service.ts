import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Rating } from '../schemas/ratings.schema';
import { Application } from 'src/schemas/application.schema';
import { Job } from 'src/schemas/jobs.schema';

@Injectable()
export class RatingsService {
  constructor(
    @InjectModel(Rating.name) private ratingModel: Model<any>,
    @InjectModel(Application.name) private appModel: Model<Application>,
    @InjectModel(Job.name) private jobModel: Model<Job>,
  ) {}

  async create(
    fromUserId: string,
    data: { toUserId: string; jobId: string; stars: number; comment?: string },
  ) {
    // 1) има ли завършена и платена кандидатура?
    const app = await this.appModel
      .findOne({
        jobId: new Types.ObjectId(data.jobId),
        status: 'paid',
        $or: [
          { candidateId: new Types.ObjectId(fromUserId) },
          // employer ще оставя рейтинг към кандидата – проверка чрез job.employerId
        ],
      })
      .lean();

    const job = await this.jobModel
      .findById(new Types.ObjectId(data.jobId))
      .lean();
    if (!job) throw new BadRequestException('Job not found');

    const isEmployer = String(job.employerId) === String(fromUserId);
    const isCandidate = !!app && String(app.candidateId) === String(fromUserId);
    if (!isEmployer && !isCandidate) {
      throw new ForbiddenException('Only participants can rate');
    }

    if (!app) {
      throw new BadRequestException('Rating allowed only after payment');
    }

    // 2) уникалност: един рейтинг от A към B за този job
    try {
      return await this.ratingModel.create({
        ...data,
        fromUserId: new Types.ObjectId(fromUserId),
      });
    } catch (e: any) {
      if (e?.code === 11000) throw new BadRequestException('Already rated');
      throw e;
    }
  }

  async getForUser(userId: string) {
    return this.ratingModel.find({ toUserId: userId }).exec();
  }
}
