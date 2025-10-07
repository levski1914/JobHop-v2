import { Injectable, BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Escrow, EscrowDocument } from '../schemas/escrow.schema';
import { Payout, PayoutDocument } from '../schemas/payout.schema';
import {
  ProcessedEvent,
  ProcessedEventDocument,
} from '../schemas/processed-event.schema';
import {
  Application,
  ApplicationDocument,
} from 'src/schemas/application.schema';

@Injectable()
export class PaymentsService {
  private stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  constructor(
    @InjectModel(Escrow.name) private escrowModel: Model<EscrowDocument>,
    @InjectModel(Payout.name) private payoutModel: Model<PayoutDocument>,
    @InjectModel(ProcessedEvent.name)
    private peModel: Model<ProcessedEventDocument>,
    @InjectModel(Application.name) private appModel: Model<ApplicationDocument>, // <-- ДОБАВЕНО
  ) {}

  async createConnectedAccount() {
    const acc = await this.stripe.accounts.create({ type: 'express' });
    return { accountId: acc.id };
  }

  async createConnectLink(accountId: string) {
    const link = await this.stripe.accountLinks.create({
      account: accountId,
      refresh_url: process.env.FRONTEND_URL + '/profile?onboarding=refresh',
      return_url: process.env.FRONTEND_URL + '/profile?onboarding=done',
      type: 'account_onboarding',
    });
    return { url: link.url };
  }

  async createEscrow(jobId: string, employerId: string, amountBGN: number) {
    const pi = await this.stripe.paymentIntents.create({
      amount: Math.round(amountBGN * 100),
      currency: 'bgn',
      automatic_payment_methods: { enabled: true, allow_redirects: 'never' },
      metadata: { jobId, employerId },
    });
    const escrow = await this.escrowModel.create({
      jobId: new Types.ObjectId(jobId),
      employerId: new Types.ObjectId(employerId),
      amount: amountBGN,
      stripePaymentIntentId: pi.id,
      status: 'awaiting_deposit',
    });
    return { clientSecret: pi.client_secret, escrowId: escrow._id };
  }

  async release(
    applicationId: string,
    candidateId: string,
    destinationAccountId: string,
    amountBGN: number,
  ) {
    if (!destinationAccountId)
      throw new BadRequestException('Candidate has no Stripe account');
    const tr = await this.stripe.transfers.create({
      amount: Math.round(amountBGN * 100),
      currency: 'bgn',
      destination: destinationAccountId,
      metadata: { applicationId, candidateId },
    });
    await this.payoutModel.create({
      applicationId: new Types.ObjectId(applicationId),
      candidateId: new Types.ObjectId(candidateId),
      amount: amountBGN,
      stripeTransferId: tr.id,
      status: 'pending',
    });
    return tr;
  }

  constructWebhookEvent(rawBody: Buffer, signature: string) {
    return this.stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  }

  async markEventProcessedOrThrow(eventId: string) {
    try {
      await this.peModel.create({ eventId });
    } catch (e: any) {
      if (e?.code === 11000) throw new BadRequestException('Duplicate webhook');
      throw e;
    }
  }

  async onPaymentIntentSucceeded(pi: Stripe.PaymentIntent) {
    const escrow = await this.escrowModel.findOne({
      stripePaymentIntentId: pi.id,
    });
    if (!escrow) return;
    escrow.status = 'funded';
    await escrow.save();
  }

  async onTransferPaid(tr: Stripe.Transfer) {
    const payout = await this.payoutModel.findOne({ stripeTransferId: tr.id });
    if (!payout) return;
    payout.status = 'paid';
    await payout.save();
  }
  async onTransferCreated(tr: Stripe.Transfer) {
    const payout = await this.payoutModel.findOne({ stripeTransferId: tr.id });
    if (!payout) return;
    payout.status = 'paid'; // считаме transfer == изплатено по вътрешния ни модел
    await payout.save();
  }

  // (по желание)
  async onTransferFailedOrReversed(tr: Stripe.Transfer) {
    await this.payoutModel.updateOne(
      { stripeTransferId: tr.id },
      { $set: { status: 'failed' } },
    );
  }

  async ensureCanRelease(jobId: string, applicationId: string) {
    const escrow = await this.escrowModel.findOne({
      jobId: new Types.ObjectId(jobId),
    });
    if (!escrow || escrow.status !== 'funded') {
      throw new BadRequestException('Escrow not funded');
    }
    const app = await this.appModel.findById(applicationId); // ако нямаш appModel, инжектирай го (ApplicationsService или модел)
    if (!app) throw new BadRequestException('Application not found');
    if (app.status !== 'completed')
      throw new BadRequestException('Work not marked completed');
    return { escrow, app };
  }
}
