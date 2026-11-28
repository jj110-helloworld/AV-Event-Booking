import { Transform } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, Min } from 'class-validator';
import { EventStatus } from '../../common/enums';

export class CreateEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  eventName: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  eventDescription?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  category: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'eventDate must be in YYYY-MM-DD format' })
  @IsDateString({ strict: true }, { message: 'eventDate must be a valid date' })
  eventDate: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, { message: 'eventTime must be in HH:mm or HH:mm:ss format' })
  eventTime: string;

  @IsInt()
  @Min(1)
  venueId: number;

  @IsOptional()
  @IsEnum(EventStatus)
  status?: EventStatus;
}
