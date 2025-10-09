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
    const res = await this.svc.generateAndStore({ applicationId, ...body });

    // запиши ключ (и по желание URL)
    await this.apps.attachContract(applicationId, res.key, res.url);

    // обнови статуса
    await this.apps.markContractGenerated(applicationId);

    return res; // frontend-ът пак ще види url веднага
  }
}
