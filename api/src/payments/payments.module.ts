import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { ApplicationModule } from 'src/application/application.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Escrow, EscrowSchema } from 'src/schemas/escrow.schema';
import { Payout, PayoutSchema } from 'src/schemas/payout.schema';
import {
  ProcessedEvent,
  ProcessedEventSchema,
} from 'src/schemas/processed-event.schema';
import { Application, ApplicationSchema } from 'src/schemas/application.schema';
import { Job, JobSchema } from 'src/schemas/jobs.schema';

@Module({
  imports: [
    ApplicationModule,
    MongooseModule.forFeature([
      { name: Escrow.name, schema: EscrowSchema },
      { name: Payout.name, schema: PayoutSchema },
      { name: ProcessedEvent.name, schema: ProcessedEventSchema },
      { name: Application.name, schema: ApplicationSchema },
      { name: Job.name, schema: JobSchema },
    ]),
  ],
  providers: [PaymentsService],
  controllers: [PaymentsController],
  exports: [PaymentsService],
})
export class PaymentsModule {}
