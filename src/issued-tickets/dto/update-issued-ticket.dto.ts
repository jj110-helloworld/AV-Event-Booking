import { IsEnum } from 'class-validator';
import { IssuedTicketStatus } from '../../common/enums';

export class UpdateIssuedTicketDto {
  @IsEnum(IssuedTicketStatus)
  status: IssuedTicketStatus;
}
