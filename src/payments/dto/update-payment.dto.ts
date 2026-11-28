import { IsEnum } from 'class-validator';
import { PaymentStatus } from '../../common/enums';

export class UpdatePaymentDto {
  @IsEnum(PaymentStatus)
  status: PaymentStatus;
}
