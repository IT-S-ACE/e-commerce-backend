import { Injectable } from '@nestjs/common';
import { PaymentStatus } from '../orders/enums/payment-status.enum';

@Injectable()
export class PaymentsService {
  simulatePayment(
    userId: number,
    amount: number,
    simulateFailure = false,
    orderReference?: string,
  ): { status: PaymentStatus; userId: number; amount: number; orderReference?: string } {
    if (simulateFailure) {
      return { status: PaymentStatus.FAILED, userId, amount, orderReference };
    }
    return { status: PaymentStatus.SUCCESS, userId, amount, orderReference };
  }
}
