import { Body, Controller, Param, Post } from '@nestjs/common';
import { ContractsService } from './contracts.service';
import { ApplicationsService } from '../application/application.service';

@Controller('contracts')
export class ContractsController {
  constructor(
    private readonly svc: ContractsService,
    private readonly apps: ApplicationsService,
  ) {}

  @Post(':applicationId/generate')
  async generate(
    @Param('applicationId') applicationId: string,
    @Body() body: any,
  ) {
    // body трябва да включва employerName, candidateName, jobTitle, gross, net, npr, taxRate
    const res = await this.svc.generateAndStore({ applicationId, ...body });
    await this.apps.markContractGenerated(applicationId);
    return res;
  }
}
