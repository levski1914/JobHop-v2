import { Module } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { RatingsController } from './ratings.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Rating, RatingSchema } from 'src/schemas/ratings.schema';
import { Application, ApplicationSchema } from 'src/schemas/application.schema';
import { Job, JobSchema } from 'src/schemas/jobs.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Rating.name, schema: RatingSchema }]),
    MongooseModule.forFeature([
      { name: Application.name, schema: ApplicationSchema },
      { name: Job.name, schema: JobSchema },
    ]),
  ],

  providers: [RatingsService],
  controllers: [RatingsController],
})
export class RatingsModule {}
