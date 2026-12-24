import { Body, Controller, Get, Headers, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { CurrentUser, RequestUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { PaymentsService } from './payments.service';
import { CreatePaymentIntentDto } from './dto';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Public()
  @Get('methods')
  methods() {
    return this.payments.paymentMethods();
  }

  @Post('stripe/intent')
  createIntent(@Body() body: CreatePaymentIntentDto, @CurrentUser() user: RequestUser) {
    return this.payments.createStripeIntent(body.orderId, user);
  }

  @Public()
  @Post('stripe/webhook')
  webhook(
    @Headers('stripe-signature') signature: string | undefined,
    @Req() request: Request & { rawBody?: Buffer },
  ) {
    return this.payments.handleStripeWebhook(signature, request.rawBody);
  }
}
