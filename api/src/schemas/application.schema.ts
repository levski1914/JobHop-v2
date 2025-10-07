import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ApplicationDocument = HydratedDocument<Application>;
export type ApplicationStatus =
  | 'applied'
  | 'accepted'
  | 'contract_generated'
  | 'completed'
  | 'paid'
  | 'rejected'
  | 'cancelled';

@Schema({ timestamps: true })
export class Application {
  @Prop({ type: Types.ObjectId, ref: 'Job', required: true })
  jobId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  candidateId: Types.ObjectId;

  @Prop({
    type: String,
    enum: [
      'applied',
      'accepted',
      'contract_generated',
      'completed',
      'paid',
      'rejected',
      'cancelled',
    ],
    default: 'applied',
  })
  status: ApplicationStatus;

  @Prop() notes?: string;
}
export const ApplicationSchema = SchemaFactory.createForClass(Application);

ApplicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });
ApplicationSchema.index({ jobId: 1, status: 1 });
