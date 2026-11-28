import { IsEnum, IsInt, IsNumber, IsOptional, IsString, Matches, MaxLength, Min } from 'class-validator';
import { PaymentMethod } from '../../common/enums';

export class CreatePaymentDto {
  @IsInt()
  @Min(1)
  bookingId: number;

  @IsEnum(PaymentMethod, { message: `paymentMethod must be one of: ${Object.values(PaymentMethod).join(', ')}` })
  paymentMethod: PaymentMethod;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Matches(/^[A-Za-z0-9-]+$/, { message: 'transactionReference may only contain letters, numbers, and dashes' })
  transactionReference?: string;
}
