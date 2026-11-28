import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IssuedTicket } from '../issued-tickets/issued-ticket.entity';
import { Ticket } from '../tickets/ticket.entity';
import { Booking } from './booking.entity';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

@Module({
  imports: [TypeOrmModule.forFeature([Booking, Ticket, IssuedTicket])],
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}
