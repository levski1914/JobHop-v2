import { Module } from '@nestjs/common';
import { ContractsService } from './contracts.service';
import { ContractsController } from './contracts.controller';
import { ApplicationsService } from 'src/application/application.service';
import { ApplicationModule } from 'src/application/application.module';

@Module({
  imports: [ApplicationModule],
  providers: [ContractsService],
  controllers: [ContractsController],
  exports: [ContractsService],
})
export class ContractsModule {}
