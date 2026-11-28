import 'dotenv/config';
import 'reflect-metadata';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { generateTicketCode } from '../bookings/booking-lifecycle';
import { Booking } from '../bookings/booking.entity';
import {
  AccountStatus,
  BookingStatus,
  EventStatus,
  IssuedTicketStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from '../common/enums';
import { databaseConfig } from '../config/database.config';
import { ensureDatabase } from '../config/ensure-database';
import { Event } from '../events/event.entity';
import { IssuedTicket } from '../issued-tickets/issued-ticket.entity';
import { Payment } from '../payments/payment.entity';
import { Ticket } from '../tickets/ticket.entity';
import { User } from '../users/user.entity';
import { Venue } from '../venues/venue.entity';

async function seed() {
  await ensureDatabase();
  const dataSource = new DataSource({ ...databaseConfig(), synchronize: false });
  await dataSource.initialize();
  console.log(`Connected to database "${dataSource.options.database}"`);

  await dataSource.synchronize(true);
  console.log('Tables dropped and recreated');

  const checks: [string, string, string][] = [
    ['users', 'chk_user_email', "`email` LIKE '%_@_%._%'"],
    ['venues', 'chk_venue_capacity', '`capacity` > 0'],
    ['tickets', 'chk_ticket_price', '`price` >= 0'],
    ['tickets', 'chk_ticket_quantity', '`quantityAvailable` >= 0'],
    ['bookings', 'chk_booking_quantity', '`quantity` > 0'],
    ['bookings', 'chk_booking_total', '`totalAmount` >= 0'],
    ['payments', 'chk_payment_amount', '`amount` >= 0'],
  ];
  for (const [table, name, expression] of checks) {
    await dataSource.query(`ALTER TABLE \`${table}\` ADD CONSTRAINT \`${name}\` CHECK (${expression})`);
  }
  console.log('CHECK constraints added');

  const users = dataSource.getRepository(User);
  const venues = dataSource.getRepository(Venue);
  const events = dataSource.getRepository(Event);
  const tickets = dataSource.getRepository(Ticket);
  const bookings = dataSource.getRepository(Booking);
  const payments = dataSource.getRepository(Payment);
  const issued = dataSource.getRepository(IssuedTicket);

  const adminHash = await bcrypt.hash('Admin@123', 10);
  const customerHash = await bcrypt.hash('Customer@123', 10);

  const [admin, alex, maria, juan] = await users.save([
    users.create({
      firstName: 'Julesjen',
      lastName: 'Samonte',
      email: 'admin@eventhub.com',
      passwordHash: adminHash,
      phoneNumber: '09170000001',
      role: UserRole.Admin,
    }),
    users.create({
      firstName: 'Alex',
      lastName: 'Reyes',
      email: 'alex@example.com',
      passwordHash: customerHash,
      phoneNumber: '09171234567',
      role: UserRole.Customer,
    }),
    users.create({
      firstName: 'Maria',
      lastName: 'Santos',
      email: 'maria@example.com',
      passwordHash: customerHash,
      phoneNumber: '09181234567',
      role: UserRole.Customer,
    }),
    users.create({
      firstName: 'Juan',
      lastName: 'Dela Cruz',
      email: 'juan@example.com',
      passwordHash: customerHash,
      phoneNumber: '09191234567',
      role: UserRole.Customer,
    }),
    users.create({
      firstName: 'Carlo',
      lastName: 'Mendoza',
      email: 'carlo@example.com',
      passwordHash: customerHash,
      phoneNumber: '09201234567',
      role: UserRole.Customer,
      accountStatus: AccountStatus.Disabled,
    }),
  ]);
  console.log('Users seeded');

  const [cityHall, convention, openGrounds, arena] = await venues.save([
    venues.create({ venueName: 'City Events Hall', address: 'Imus, Cavite', capacity: 1000 }),
    venues.create({ venueName: 'Cavite Convention Center', address: 'Trece Martires City, Cavite', capacity: 2500 }),
    venues.create({ venueName: 'Tagaytay Open Grounds', address: 'Tagaytay City, Cavite', capacity: 5000 }),
    venues.create({ venueName: 'Dasmarinas Sports Arena', address: 'Dasmarinas City, Cavite', capacity: 8000 }),
  ]);
  console.log('Venues seeded');

  const eventRows = await events.save([
    events.create({
      eventName: 'Summer Music Fest',
      eventDescription: 'A live music event featuring local performers and bands.',
      category: 'Concert',
      eventDate: '2026-12-10',
      eventTime: '18:00:00',
      venueId: openGrounds.venueId,
      userId: admin.userId,
      status: EventStatus.Published,
    }),
    events.create({
      eventName: 'Comedy Night',
      eventDescription: 'Stand-up comedy featuring the best comedians in the province.',
      category: 'Comedy',
      eventDate: '2026-12-18',
      eventTime: '20:00:00',
      venueId: cityHall.venueId,
      userId: admin.userId,
      status: EventStatus.Published,
    }),
    events.create({
      eventName: 'Noche Buena: A Christmas Musical',
      eventDescription: 'A family-friendly holiday musical with an original Filipino score.',
      category: 'Theater',
      eventDate: '2026-12-20',
      eventTime: '19:00:00',
      venueId: convention.venueId,
      userId: admin.userId,
      status: EventStatus.Published,
    }),
    events.create({
      eventName: 'Acoustic Evening',
      eventDescription: 'An intimate evening of acoustic performances.',
      category: 'Concert',
      eventDate: '2026-12-22',
      eventTime: '19:30:00',
      venueId: cityHall.venueId,
      userId: admin.userId,
      status: EventStatus.Published,
    }),
    events.create({
      eventName: 'Cavite eSports Championship',
      eventDescription: 'Regional finals of the Cavite inter-school eSports league.',
      category: 'Sports',
      eventDate: '2027-01-15',
      eventTime: '13:00:00',
      venueId: arena.venueId,
      userId: admin.userId,
      status: EventStatus.Published,
    }),
    events.create({
      eventName: 'Valentine Jazz Night',
      eventDescription: 'Smooth jazz for couples. Details are still being finalized.',
      category: 'Concert',
      eventDate: '2027-02-14',
      eventTime: '20:00:00',
      venueId: convention.venueId,
      userId: admin.userId,
      status: EventStatus.Draft,
    }),
    events.create({
      eventName: 'Halloween Costume Party',
      eventDescription: 'Costume contest, live DJ, and themed booths.',
      category: 'Party',
      eventDate: '2026-10-31',
      eventTime: '21:00:00',
      venueId: cityHall.venueId,
      userId: admin.userId,
      status: EventStatus.Completed,
    }),
    events.create({
      eventName: 'Cavite Food Festival',
      eventDescription: 'Regional delicacies and cooking demos. Cancelled due to weather.',
      category: 'Festival',
      eventDate: '2026-11-29',
      eventTime: '10:00:00',
      venueId: openGrounds.venueId,
      userId: admin.userId,
      status: EventStatus.Cancelled,
    }),
  ]);
  const [musicFest, comedy, musical, acoustic, esports, jazz, halloween, foodFest] = eventRows;
  console.log('Events seeded');

  const t = (event: Event, ticketType: string, price: number, quantityAvailable: number) =>
    tickets.create({ eventId: event.eventId, ticketType, price, quantityAvailable });

  const ticketRows = await tickets.save([
    t(musicFest, 'General Admission', 500, 3000),
    t(musicFest, 'VIP', 1200, 500),
    t(musicFest, 'Premium', 2500, 100),
    t(comedy, 'General Admission', 350, 600),
    t(comedy, 'VIP', 800, 100),
    t(musical, 'General Admission', 450, 1800),
    t(musical, 'VIP', 1000, 300),
    t(acoustic, 'General Admission', 300, 700),
    t(acoustic, 'VIP', 750, 50),
    t(esports, 'General Admission', 250, 6000),
    t(esports, 'VIP', 900, 800),
    t(jazz, 'Couple Pass', 1800, 200),
    t(halloween, 'General Admission', 400, 800),
    t(foodFest, 'Day Pass', 150, 4000),
  ]);
  const ticketByKey = (event: Event, type: string) =>
    ticketRows.find((row) => row.eventId === event.eventId && row.ticketType === type);
  console.log('Tickets seeded');

  const book = async (customer: User, ticket: Ticket, quantity: number, status: BookingStatus) => {
    if (status !== BookingStatus.Cancelled) {
      ticket.quantityAvailable -= quantity;
      await tickets.save(ticket);
    }
    return bookings.save(
      bookings.create({
        customerId: customer.userId,
        ticketId: ticket.ticketId,
        quantity,
        totalAmount: ticket.price * quantity,
        status,
      }),
    );
  };

  const pay = (
    booking: Booking,
    method: PaymentMethod,
    status: PaymentStatus,
    reference: string,
  ) =>
    payments.save(
      payments.create({
        bookingId: booking.bookingId,
        paymentMethod: method,
        amount: booking.totalAmount,
        status,
        transactionReference: reference,
        paymentDate: new Date(),
      }),
    );

  const issue = (booking: Booking, eventId: number, status: IssuedTicketStatus) =>
    issued.save(
      Array.from({ length: booking.quantity }, () =>
        issued.create({ bookingId: booking.bookingId, ticketCode: generateTicketCode(eventId), status }),
      ),
    );

  const b1 = await book(alex, ticketByKey(musicFest, 'General Admission'), 2, BookingStatus.Confirmed);
  await pay(b1, PaymentMethod.EWallet, PaymentStatus.Paid, 'TXN-2026-0001');
  await issue(b1, musicFest.eventId, IssuedTicketStatus.Valid);

  const b2 = await book(alex, ticketByKey(comedy, 'VIP'), 1, BookingStatus.Pending);
  await pay(b2, PaymentMethod.Card, PaymentStatus.Pending, 'TXN-2026-0002');

  await book(maria, ticketByKey(musicFest, 'VIP'), 2, BookingStatus.Pending);

  const b4 = await book(maria, ticketByKey(musical, 'General Admission'), 4, BookingStatus.Confirmed);
  await pay(b4, PaymentMethod.BankTransfer, PaymentStatus.Paid, 'TXN-2026-0003');
  await issue(b4, musical.eventId, IssuedTicketStatus.Valid);

  const b5 = await book(juan, ticketByKey(acoustic, 'General Admission'), 1, BookingStatus.Cancelled);
  await pay(b5, PaymentMethod.EWallet, PaymentStatus.Refunded, 'TXN-2026-0004');
  await issue(b5, acoustic.eventId, IssuedTicketStatus.Cancelled);

  const b6 = await book(juan, ticketByKey(halloween, 'General Admission'), 2, BookingStatus.Completed);
  await pay(b6, PaymentMethod.EWallet, PaymentStatus.Paid, 'TXN-2026-0005');
  await issue(b6, halloween.eventId, IssuedTicketStatus.Used);

  await book(juan, ticketByKey(esports, 'VIP'), 3, BookingStatus.Pending);
  console.log('Bookings, payments, and issued tickets seeded');

  await dataSource.destroy();

  console.log('');
  console.log('Seeding complete. Login accounts:');
  console.table([
    { role: 'Admin', email: 'admin@eventhub.com', password: 'Admin@123' },
    { role: 'Customer', email: 'alex@example.com', password: 'Customer@123' },
    { role: 'Customer', email: 'maria@example.com', password: 'Customer@123' },
    { role: 'Customer', email: 'juan@example.com', password: 'Customer@123' },
    { role: 'Customer (Disabled)', email: 'carlo@example.com', password: 'Customer@123' },
  ]);
}

seed().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exit(1);
});
