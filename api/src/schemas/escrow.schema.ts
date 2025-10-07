import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type EscrowDocument = HydratedDocument<Escrow>;

@Schema({ timestamps: true })
export class Escrow {
  @Prop({ type: Types.ObjectId, ref: 'Job', required: true })
  jobId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  employerId: Types.ObjectId;
  @Prop({ required: true }) amount: number; // в BGN
  @Prop({ default: 'BGN' }) currency: string;

  @Prop() stripePaymentIntentId?: string;
  @Prop({
    enum: ['awaiting_deposit', 'funded', 'released', 'refunded'],
    default: 'awaiting_deposit',
  })
  status: 'awaiting_deposit' | 'funded' | 'released' | 'refunded';
}
export const EscrowSchema = SchemaFactory.createForClass(Escrow);
EscrowSchema.index({ jobId: 1, status: 1 });
