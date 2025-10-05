import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type JobDocument = HydratedDocument<Job>;
export type IncomeType = 'service_25_npr' | 'authors_40_npr' | 'agri_60_npr';
export type JobStatus = 'open' | 'assigned' | 'done' | 'cancelled';
export type IncomeCategory = 'service_25' | 'creative_40' | 'agri_60';
@Schema({ timestamps: true })
export class Job {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  employerId: Types.ObjectId;

  @Prop({ required: true }) title: string;
  @Prop({ required: true }) description: string;

  @Prop() locationText?: string;
  @Prop({ type: [Number], index: '2dsphere', default: undefined })
  locationGeo?: number[]; // [lng, lat]

  @Prop({ required: true }) dateFrom: Date;
  @Prop({ required: true }) dateTo: Date;
  @Prop({ required: true }) hours: number;

  @Prop({ required: true, min: 0 }) grossAmount: number;

  @Prop({ type: String, enum: ['service_25','creative_40','agri_60'], default: 'service_25' })
  incomeCategory: IncomeCategory;

  @Prop({ type: String, enum: ['open','assigned','done','cancelled'], default: 'open' })
  status: JobStatus;
  @Prop({ type: String }) employerName?: string; // 🆕 добавяме това
}
export const JobSchema = SchemaFactory.createForClass(Job);
