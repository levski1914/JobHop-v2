import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ConfigDocument = HydratedDocument<Config>;

@Schema({ timestamps: true })
export class Config {
  @Prop({ required: true }) year: number;
  @Prop({ required: true, default: 0.1 }) taxRate: number;
  @Prop({ type: [Number], default: [0.25, 0.4, 0.6] }) nprOptions: number[];
  @Prop({ default: true }) active: boolean;
}
export const ConfigSchema = SchemaFactory.createForClass(Config);
ConfigSchema.index({ year: 1, active: 1 });
