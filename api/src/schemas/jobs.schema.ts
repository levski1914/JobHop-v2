import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type JobDocument = HydratedDocument<Job>;
export type JobStatus = 'open' | 'assigned' | 'done' | 'cancelled' | 'closed';
export type IncomeCategory = 'service_25' | 'creative_40' | 'agri_60';

@Schema({ timestamps: true })
export class Job {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  employerId: Types.ObjectId;

  @Prop({ required: true }) title: string;
  @Prop({ required: true }) description: string;

  @Prop() locationText?: string;

  // GeoJSON: { type: 'Point', coordinates: [lng, lat] }
  @Prop({
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
  })
  location?: { type: 'Point'; coordinates: [number, number] };

  @Prop({ required: true }) dateFrom: Date;
  @Prop({ required: true }) dateTo: Date;
  @Prop({ required: true }) hours: number;

  @Prop({ required: true, min: 0 }) grossAmount: number;

  @Prop({
    type: String,
    enum: ['service_25', 'creative_40', 'agri_60'],
    default: 'service_25',
  })
  incomeCategory: IncomeCategory;

  // seats/broiach
  @Prop({ default: 1 }) seats: number;
  @Prop({ default: 0 }) acceptedCount: number;

  @Prop({
    type: String,
    enum: ['open', 'assigned', 'done', 'cancelled', 'closed'],
    default: 'open',
  })
  status: JobStatus;

  @Prop({ type: String }) employerName?: string;
}

export const JobSchema = SchemaFactory.createForClass(Job);

// Индекси
JobSchema.index({ status: 1, dateFrom: 1 });
JobSchema.index({ grossAmount: 1 });
// 2dsphere индекс (ако ползваш вложеното поле "location")
JobSchema.index({ location: '2dsphere' });
