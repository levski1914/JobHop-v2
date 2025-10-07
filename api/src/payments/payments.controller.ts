import {
  Body,
  Controller,
  Headers,
  Param,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { ApplicationsService } from '../application/application.service';
import { Public } from 'src/auth/public.decorator';
import { Roles } from 'src/auth/roles.decorator';

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly svc: PaymentsService,
    private readonly apps: ApplicationsService,
  ) {}

  @Post('/connect-account') createAccount() {
    return this.svc.createConnectedAccount();
  }
  @Post('/connect-link') connectLink(@Body() body: { accountId: string }) {
    return this.svc.createConnectLink(body.accountId);
  }

  @Post('/escrow/:jobId/deposit')
  createEscrow(
    @Param('jobId') jobId: string,
    @Body() body: { amount: number; employerId: string },
  ) {
    return this.svc.createEscrow(jobId, body.employerId, body.amount);
  }

  // payments/payments.controller.ts
  @Post('/release')
  @Roles('employer')
  // + JobOwnerGuard ако подаваш jobId в тялото
  async release(
    @Body()
    b: {
      applicationId: string;
      jobId: string;
      candidateId: string;
      candidateAccountId: string;
      amount: number;
    },
  ) {
    await this.svc.ensureCanRelease(b.jobId, b.applicationId); // <-- ключовата проверка
    const tr = await this.svc.release(
      b.applicationId,
      b.candidateId,
      b.candidateAccountId,
      b.amount,
    );
    return tr;
  }

  @Public()
  @Post('/webhook')
  async webhook(
    @Req() req: any,
    @Res() res: any,
    @Headers('stripe-signature') sig: string,
  ) {
    try {
      const event = this.svc.constructWebhookEvent(req.rawBody, sig);
      await this.svc.markEventProcessedOrThrow(event.id);

      switch (event.type as string) {
        case 'payment_intent.succeeded':
          await this.svc.onPaymentIntentSucceeded(event.data.object as any);
          break;

        // ✅ transfer събития
        case 'transfer.created':
          await this.svc.onTransferCreated(event.data.object as any);
          // по желание: this.apps.markPaid(applicationId) ако държиш тук да заключиш статуса
          break;

        // (опционално покрий негативни сценарии)
        case 'transfer.failed':
        case 'transfer.reversed':
          await this.svc.onTransferFailedOrReversed(event.data.object as any);
          break;
      }
      res.json({ ok: true });
    } catch (e: any) {
      if (e?.message === 'Duplicate webhook')
        return res.json({ ok: true, dedup: true });
      return res.status(400).send(`Webhook error: ${e.message}`);
    }
  }

  // payments/payments.controller.ts
}
