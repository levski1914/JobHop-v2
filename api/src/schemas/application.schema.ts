import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Application extends Document {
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
    ],
    default: 'applied',
  })
  status: string;

  @Prop() notes?: string;
}
export const ApplicationSchema = SchemaFactory.createForClass(Application);
