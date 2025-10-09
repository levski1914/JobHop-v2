import { Module } from '@nestjs/common';
import { ApplicationsService } from './application.service';
import { ApplicationsController } from './application.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Application, ApplicationSchema } from 'src/schemas/application.schema';
import { Job, JobSchema } from 'src/schemas/jobs.schema';
import { ContractsService } from 'src/contracts/contracts.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Application.name, schema: ApplicationSchema },
    ]),
    MongooseModule.forFeature([{ name: Job.name, schema: JobSchema }]),
  ],
  providers: [ApplicationsService, ContractsService],
  controllers: [ApplicationsController],
  exports: [ApplicationsService],
})
export class ApplicationModule {}
