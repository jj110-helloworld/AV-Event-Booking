import { randomBytes } from 'crypto';
import { EntityManager, In } from 'typeorm';
import { BookingStatus, IssuedTicketStatus, PaymentStatus } from '../common/enums';
import { IssuedTicket } from '../issued-tickets/issued-ticket.entity';
import { Payment } from '../payments/payment.entity';
import { Ticket } from '../tickets/ticket.entity';
import { Booking } from './booking.entity';

export function generateTicketCode(eventId: number): string {
  return `EVT${eventId}-${randomBytes(4).toString('hex').toUpperCase()}`;
}

export async function issueTickets(manager: EntityManager, booking: Booking): Promise<void> {
  const existing = await manager.count(IssuedTicket, { where: { bookingId: booking.bookingId } });
  if (existing > 0) {
    return;
  }
  const ticket = await manager.findOneByOrFail(Ticket, { ticketId: booking.ticketId });
  const rows = Array.from({ length: booking.quantity }, () =>
    manager.create(IssuedTicket, {
      bookingId: booking.bookingId,
      ticketCode: generateTicketCode(ticket.eventId),
      status: IssuedTicketStatus.Valid,
    }),
  );
  await manager.save(IssuedTicket, rows);
}

export async function cancelBooking(manager: EntityManager, booking: Booking): Promise<void> {
  await manager.increment(Ticket, { ticketId: booking.ticketId }, 'quantityAvailable', booking.quantity);
  await manager.update(
    IssuedTicket,
    { bookingId: booking.bookingId, status: IssuedTicketStatus.Valid },
    { status: IssuedTicketStatus.Cancelled },
  );
  await manager.update(
    Payment,
    { bookingId: booking.bookingId, status: PaymentStatus.Paid },
    { status: PaymentStatus.Refunded },
  );
  await manager.update(
    Payment,
    { bookingId: booking.bookingId, status: PaymentStatus.Pending },
    { status: PaymentStatus.Failed },
  );
  await manager.update(Booking, { bookingId: booking.bookingId }, { status: BookingStatus.Cancelled });
}

export async function hasOpenPayment(manager: EntityManager, bookingId: number): Promise<boolean> {
  return manager.exists(Payment, {
    where: { bookingId, status: In([PaymentStatus.Pending, PaymentStatus.Paid]) },
  });
}
