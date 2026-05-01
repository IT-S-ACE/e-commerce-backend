import { IsBoolean, IsOptional } from 'class-validator';

export class CheckoutDto {
  @IsBoolean()
  @IsOptional()
  simulatePaymentFailure?: boolean;
}
