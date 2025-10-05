import { Module } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { JobsController } from './jobs.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Job, JobSchema } from 'src/schemas/jobs.schema';
import { Profile,ProfileSchema } from 'src/schemas/user.schema';
@Module({
  imports: [MongooseModule.forFeature([{ name: Job.name, schema: JobSchema },{ name: Profile.name, schema: ProfileSchema },])],
  providers: [JobsService],
  controllers: [JobsController],
})
export class JobsModule {}
