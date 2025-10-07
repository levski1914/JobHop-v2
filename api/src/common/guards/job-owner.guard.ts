import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

@Injectable()
export class JobOwnerGuard implements CanActivate {
  constructor(@InjectModel('Job') private jobModel: Model<any>) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const jobId = req.params.jobId || req.body.jobId || req.query.jobId;
    if (!jobId) return true; // няма job контекст
    const job = await this.jobModel
      .findById(new Types.ObjectId(jobId), { employerId: 1 })
      .lean<{ employerId?: Types.ObjectId }>();
    if (!job || !job.employerId) throw new ForbiddenException('Job not found');
    req.jobOwnerId = String(job.employerId);
    // пример: само employer може да пипа статуса
    if (req.method !== 'GET' && String(req.user._id) !== String(job.employerId))
      throw new ForbiddenException('Not job owner');
    return true;
  }
}
