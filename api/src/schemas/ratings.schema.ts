import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Rating extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  fromUserId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  toUserId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Job', required: true })
  jobId: Types.ObjectId;

  @Prop({ min: 1, max: 5 }) stars: number;
  @Prop() comment?: string;
}
export const RatingSchema = SchemaFactory.createForClass(Rating);
RatingSchema.index({ fromUserId: 1, toUserId: 1, jobId: 1 }, { unique: true });
