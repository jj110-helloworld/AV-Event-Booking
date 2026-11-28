import { DataSourceOptions } from 'typeorm';
import { Booking } from '../bookings/booking.entity';
import { Event } from '../events/event.entity';
import { IssuedTicket } from '../issued-tickets/issued-ticket.entity';
import { Payment } from '../payments/payment.entity';
import { Ticket } from '../tickets/ticket.entity';
import { User } from '../users/user.entity';
import { Venue } from '../venues/venue.entity';

export const entities = [User, Venue, Event, Ticket, Booking, Payment, IssuedTicket];

export function databaseConfig(): DataSourceOptions {
  return {
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'event_ticketing_db',
    entities,
    synchronize: (process.env.DB_SYNC || 'true') === 'true',
    charset: 'utf8mb4_unicode_ci',
  };
}
