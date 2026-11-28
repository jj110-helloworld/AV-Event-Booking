import { IsInt, Max, Min } from 'class-validator';

export class CreateBookingDto {
  @IsInt()
  @Min(1)
  ticketId: number;

  @IsInt()
  @Min(1)
  @Max(10)
  quantity: number;
}
