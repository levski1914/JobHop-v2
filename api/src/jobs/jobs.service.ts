import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Job, JobDocument } from '../schemas/jobs.schema';
import { Profile, ProfileDocument } from 'src/schemas/user.schema';
@Injectable()
export class JobsService {
  constructor(
    @InjectModel(Job.name) private jobModel: Model<JobDocument>,
    @InjectModel(Profile.name) private profileModel: Model<ProfileDocument>, // <-- вместо Employer
  ) {}
  async create(employerId: string, dto: any) {
    const _id = new Types.ObjectId(employerId);

    // изтегли профила на работодателя
    const prof = await this.profileModel.findOne({ userId: _id }).lean();

    // избери име за показване: фирмено име (ако добавиш такова поле), иначе личното име, иначе имейл/дефолт
    const employerName =
      (prof as any)?.companyName || prof?.name || 'Анонимен работодател';

    return this.jobModel.create({
      employerId: _id,
      employerName, // 🆕 записваме го директно в Job
      ...dto,
      dateFrom: new Date(dto.dateFrom),
      dateTo: new Date(dto.dateTo),
    });
  }

  findOpen(limit = 50) {
    return this.jobModel
      .find({ status: 'open' })
      .sort({ createdAt: -1 })
      .limit(limit);
  }

  async findById(id: string) {
    return this.jobModel.findById(id).lean();
  }

  // по желание можеш да запазиш и този fallback за стари документи с incomeType:
  async findByIdWithEmployer(id: string) {
    const job: any = await this.jobModel.findById(id).lean();
    if (!job) return null;

    if (!job.incomeCategory && job.incomeType) {
      job.incomeCategory =
        job.incomeType === 'authors_40_npr'
          ? 'creative_40'
          : job.incomeType === 'agri_60_npr'
            ? 'agri_60'
            : 'service_25';
    }
    return job; // employerName вече е в документа
  }

  findByEmployer(employerId: string) {
    return this.jobModel
      .find({ employerId: new Types.ObjectId(employerId) })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }
}
