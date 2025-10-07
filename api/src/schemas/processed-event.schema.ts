import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ProcessedEventDocument = HydratedDocument<ProcessedEvent>;
@Schema({ timestamps: true })
export class ProcessedEvent {
  @Prop({ unique: true, required: true }) eventId: string;
  @Prop({ default: Date.now }) processedAt: Date;
}
export const ProcessedEventSchema =
  SchemaFactory.createForClass(ProcessedEvent);
