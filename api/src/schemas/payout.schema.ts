import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PayoutDocument = HydratedDocument<Payout>;

@Schema({ timestamps: true })
export class Payout {
  @Prop({ type: Types.ObjectId, ref: 'Application', required: true })
  applicationId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  candidateId: Types.ObjectId;
  @Prop({ required: true }) amount: number; // BGN
  @Prop() stripeTransferId?: string;
  @Prop({ enum: ['pending', 'paid', 'failed'], default: 'pending' }) status:
    | 'pending'
    | 'paid'
    | 'failed';
}
export const PayoutSchema = SchemaFactory.createForClass(Payout);
PayoutSchema.index({ candidateId: 1, status: 1 });
