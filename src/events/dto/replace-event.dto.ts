import { IsEnum } from 'class-validator';
import { EventStatus } from '../../common/enums';
import { CreateEventDto } from './create-event.dto';

export class ReplaceEventDto extends CreateEventDto {
  @IsEnum(EventStatus)
  declare status: EventStatus;
}
