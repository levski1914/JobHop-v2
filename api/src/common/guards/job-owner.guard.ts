// src/common/guards/job-owner.guard.ts
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Application,
  ApplicationDocument,
} from 'src/schemas/application.schema';
import { Job, JobDocument } from 'src/schemas/jobs.schema';

@Injectable()
export class JobOwnerGuard implements CanActivate {
  constructor(
    @InjectModel(Application.name)
    private readonly appModel: Model<ApplicationDocument>,
    @InjectModel(Job.name) private readonly jobModel: Model<JobDocument>,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const appId = req.params.id; // PATCH /applications/:id/status
    const uid = req.user?._id ?? req.user?.sub ?? req.user?.id;

    const app = await this.appModel.findById(appId).lean();
    if (!app) throw new NotFoundException('Application not found');

    const job = await this.jobModel.findById(app.jobId).lean();
    if (!job) throw new NotFoundException('Job not found');

    if (String(job.employerId) !== String(uid)) {
      throw new ForbiddenException('Not job owner');
    }

    // ще го използваме по-надолу ако искаме
    req.jobOwnerId = String(job.employerId);
    return true;
  }
}
