import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Application,
  ApplicationDocument,
} from '../schemas/application.schema';
import { Job, JobStatus } from 'src/schemas/jobs.schema';
import { ContractsService } from 'src/contracts/contracts.service';

const ALLOWED: Record<string, string[]> = {
  applied: ['accepted', 'rejected'],
  accepted: ['contract_generated', 'rejected', 'cancelled'],
  contract_generated: ['completed', 'cancelled'],
  completed: ['paid'],
  paid: [],
  rejected: [],
  cancelled: [],
};

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectModel(Application.name)
    private readonly appModel: Model<ApplicationDocument>,
    @InjectModel(Job.name) private readonly jobModel: Model<Job>,
    private readonly contracts: ContractsService, // <-- инжектирай
  ) {}
  async apply(jobId: string, candidateId: string) {
    try {
      return await this.appModel.create({
        jobId: new Types.ObjectId(jobId),
        candidateId: new Types.ObjectId(candidateId),
        status: 'applied',
      });
    } catch (e) {
      if (e?.code === 11000)
        throw new BadRequestException('Already applied to this job');
      throw e;
    }
  }
  async attachContract(applicationId: string, key: string, url?: string) {
    await this.appModel.updateOne(
      { _id: new Types.ObjectId(applicationId) },
      { $set: { contractKey: key, ...(url ? { contractUrl: url } : {}) } },
    );
  }

  findByJob(jobId: string) {
    return this.appModel
      .find({ jobId: new Types.ObjectId(jobId) })
      .populate('candidateId', 'email profile')
      .exec();
  }

  // application.service.ts
  async setStatus(
    id: string,
    next: string /* actingEmployerId, jobOwnerId махни ги */,
  ) {
    const app = await this.appModel.findById(id);
    if (!app) throw new NotFoundException('Application not found');

    const allowed = ALLOWED[app.status] ?? [];
    if (!allowed.includes(next)) {
      throw new BadRequestException(
        `Invalid transition ${app.status} -> ${next}`,
      );
    }

    if (next === 'accepted') {
      const job = await this.jobModel.findById(app.jobId);
      if (!job) throw new NotFoundException('Job not found');
      if (job.status === 'closed')
        throw new BadRequestException('Job is closed');

      const newCount = (job.acceptedCount ?? 0) + 1;
      if (newCount > job.seats) throw new BadRequestException('No free seats');

      job.acceptedCount = newCount;
      if (newCount >= job.seats) job.status = 'assigned' as JobStatus;
      await job.save();
    }

    app.status = next as any;
    await app.save();
    return app;
  }

  async markContractGenerated(applicationId: string) {
    const doc = await this.appModel.findById(applicationId);
    if (!doc) throw new NotFoundException();
    if (!ALLOWED[doc.status].includes('contract_generated')) {
      throw new BadRequestException(
        `Invalid transition ${doc.status} -> contract_generated`,
      );
    }
    doc.status = 'contract_generated';
    await doc.save();
    return doc;
  }

  async markPaid(applicationId: string) {
    const doc = await this.appModel.findById(applicationId);
    if (!doc) throw new NotFoundException();
    if (!ALLOWED[doc.status].includes('paid')) {
      throw new BadRequestException(`Invalid transition ${doc.status} -> paid`);
    }
    doc.status = 'paid';
    await doc.save();
    return doc;
  }
  async findByCandidate(candidateId: string) {
    const list = await this.appModel
      .find({ candidateId: new Types.ObjectId(candidateId) })
      .populate(
        'jobId',
        'title grossAmount dateFrom dateTo employerId employerName incomeCategory',
      )
      .lean()
      .exec();

    // ако имаш ключ – подпиши временен линк за сваляне (напр. 1 час)
    for (const a of list) {
      if (a.contractKey && !a.contractUrl) {
        try {
          a.contractUrl = await this.contracts['getDownloadUrl'](
            a.contractKey,
            3600,
          );
        } catch {}
      }
    }

    return list;
  }
}
