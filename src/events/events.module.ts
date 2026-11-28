import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from '../bookings/booking.entity';
import { Ticket } from '../tickets/ticket.entity';
import { Venue } from '../venues/venue.entity';
import { Event } from './event.entity';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';

@Module({
  imports: [TypeOrmModule.forFeature([Event, Venue, Ticket, Booking])],
  controllers: [EventsController],
  providers: [EventsService],
})
export class EventsModule {}
