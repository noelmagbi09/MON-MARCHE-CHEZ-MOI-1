import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import Stripe from 'stripe';
import { RequestUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { calculateOrderTotal } from './order-total';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async paymentMethods() {
    return this.prisma.paymentMethod.findMany({
      where: { enabled: true },
      select: {
        id: true,
        provider: true,
        countryCode: true,
        currencyCode: true,
        displayName: true,
      },
      orderBy: { provider: 'asc' },
    });
  }

  /**
   * Crée une intention Stripe à partir du total recalculé côté serveur.
   * Le navigateur ne fournit que l'identifiant de commande.
   */
  async createStripeIntent(orderId: string, user: RequestUser) {
    const stripe = this.getStripe();
    if (!stripe) {
      throw new ServiceUnavailableException('Stripe n’est pas configuré sur le serveur');
    }

    const isAdmin = user.roles.some((role) => role === 'ADMIN' || role === 'SUPER_ADMIN');
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, ...(isAdmin ? {} : { userId: user.id }) },
      include: { items: true },
    });
    if (!order) throw new NotFoundException('Commande introuvable');
    if (!['DRAFT', 'PENDING_PAYMENT'].includes(order.status)) {
      throw new ConflictException('Cette commande ne peut plus être payée');
    }

    const total = calculateOrderTotal(order);
    const amounts = [total, order.subtotal, order.discountTotal, order.deliveryFee, order.taxTotal];
    if (total <= 0 || amounts.some((amount) => !Number.isSafeInteger(amount) || amount < 0)) {
      throw new ConflictException('Le total de la commande est invalide');
    }
    if (total !== order.grandTotal) {
      throw new ConflictException('Le total persisté ne correspond pas aux lignes de commande');
    }

    const method = await this.prisma.paymentMethod.findFirst({
      where: {
        enabled: true,
        currencyCode: order.currencyCode,
        provider: { in: ['CARD_VISA', 'CARD_MASTER'] },
      },
    });
    if (!method) {
      throw new ServiceUnavailableException('Aucun moyen de paiement carte configuré');
    }

    const attempt = await this.prisma.paymentAttempt.create({
      data: {
        orderId: order.id,
        paymentMethodId: method.id,
        provider: method.provider,
        amount: total,
        currencyCode: order.currencyCode,
        status: 'PENDING',
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: 'payment.stripe.intent.created',
        resourceType: 'payment_attempt',
        resourceId: attempt.id,
        afterJson: { orderId: order.id, amount: total, currency: order.currencyCode },
      },
    });

    try {
      const intent = await stripe.paymentIntents.create({
        amount: total,
        currency: order.currencyCode.toLowerCase(),
        metadata: { orderId: order.id, paymentAttemptId: attempt.id },
      });
      await this.prisma.paymentAttempt.update({
        where: { id: attempt.id },
        data: { providerReference: intent.id },
      });
      return {
        paymentAttemptId: attempt.id,
        clientSecret: intent.client_secret,
        amount: total,
        currency: order.currencyCode,
      };
    } catch (error) {
      await this.prisma.paymentAttempt.update({
        where: { id: attempt.id },
        data: { status: 'FAILED' },
      });
      throw error;
    }
  }

  /** Vérifie la signature Stripe avant toute modification de statut. */
  async handleStripeWebhook(signature: string | undefined, rawBody: Buffer | undefined) {
    const stripe = this.getStripe();
    const webhookSecret = this.config.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!stripe || !webhookSecret) {
      throw new ServiceUnavailableException('Webhook Stripe non configuré');
    }
    if (!signature || !rawBody) throw new BadRequestException('Corps ou signature webhook manquant');

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } catch {
      throw new UnauthorizedException('Signature Stripe invalide');
    }

    if (event.type !== 'payment_intent.succeeded') return { received: true };
    const intent = event.data.object as Stripe.PaymentIntent;
    const attempt = await this.prisma.paymentAttempt.findFirst({
      where: { providerReference: intent.id },
      include: { order: true },
    });
    if (!attempt) throw new NotFoundException('Paiement introuvable pour cet événement');
    if (intent.amount !== attempt.amount || intent.currency.toUpperCase() !== attempt.currencyCode) {
      throw new ConflictException('Montant ou devise incompatible avec la tentative de paiement');
    }

    const payloadHash = createHash('sha256').update(rawBody).digest('hex');
    const existing = await this.prisma.paymentEvent.findFirst({
      where: { paymentAttemptId: attempt.id, providerEventId: event.id },
    });
    if (existing) return { received: true };

    await this.prisma.$transaction(async (tx) => {
      await tx.paymentEvent.create({
        data: {
          paymentAttemptId: attempt.id,
          providerEventId: event.id,
          eventType: event.type,
          payloadHash,
          processedAt: new Date(),
        },
      });
      await tx.paymentAttempt.update({
        where: { id: attempt.id },
        data: { status: 'PAID', completedAt: new Date() },
      });
      if (['DRAFT', 'PENDING_PAYMENT'].includes(attempt.order.status)) {
        await tx.order.update({
          where: { id: attempt.orderId },
          data: { status: 'CONFIRMED' },
        });
        await tx.orderStatusHistory.create({
          data: {
            orderId: attempt.orderId,
            oldStatus: attempt.order.status,
            newStatus: 'CONFIRMED',
            note: `Paiement Stripe vérifié : ${intent.id}`,
          },
        });
      }
      await tx.auditLog.create({
        data: {
          action: 'payment.stripe.verified',
          resourceType: 'payment_attempt',
          resourceId: attempt.id,
          afterJson: { providerEventId: event.id, status: 'PAID' },
        },
      });
    });

    return { received: true };
  }

  private getStripe(): Stripe | null {
    const secretKey = this.config.get<string>('STRIPE_SECRET_KEY');
    if (!secretKey) return null;
    return new Stripe(secretKey);
  }
}
