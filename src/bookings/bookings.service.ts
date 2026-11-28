import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { BookingStatus, EventStatus, UserRole } from '../common/enums';
import { paginate } from '../common/paginate';
import { Event } from '../events/event.entity';
import { IssuedTicket } from '../issued-tickets/issued-ticket.entity';
import { Ticket } from '../tickets/ticket.entity';
import { Booking } from './booking.entity';
import { cancelBooking, hasOpenPayment, issueTickets } from './booking-lifecycle';
import { BookingQueryDto } from './dto/booking-query.dto';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  [BookingStatus.Pending]: [BookingStatus.Confirmed, BookingStatus.Cancelled],
  [BookingStatus.Confirmed]: [BookingStatus.Completed, BookingStatus.Cancelled],
  [BookingStatus.Cancelled]: [],
  [BookingStatus.Completed]: [],
};

function money(value: number): number {
  return Math.round(value * 100) / 100;
}

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking) private readonly bookings: Repository<Booking>,
    @InjectRepository(IssuedTicket) private readonly issuedTickets: Repository<IssuedTicket>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateBookingDto, actor: AuthUser): Promise<Booking> {
    const bookingId = await this.dataSource.transaction(async (manager) => {
      const ticket = await manager
        .getRepository(Ticket)
        .createQueryBuilder('t')
        .setLock('pessimistic_write')
        .where('t.ticketId = :id', { id: dto.ticketId })
        .getOne();
      if (!ticket) {
        throw new NotFoundException(`No ticket exists with ID ${dto.ticketId}`);
      }
      const event = await manager.findOneBy(Event, { eventId: ticket.eventId });
      if (!event || event.status !== EventStatus.Published) {
        throw new ConflictException('This event is not open for booking');
      }
      if (ticket.quantityAvailable < dto.quantity) {
        throw new ConflictException(`Only ${ticket.quantityAvailable} ticket(s) remain for this ticket type`);
      }
      ticket.quantityAvailable -= dto.quantity;
      await manager.save(ticket);
      const booking = manager.create(Booking, {
        customerId: actor.userId,
        ticketId: ticket.ticketId,
        quantity: dto.quantity,
        totalAmount: money(ticket.price * dto.quantity),
        status: BookingStatus.Pending,
      });
      const saved = await manager.save(booking);
      return saved.bookingId;
    });
    return this.bookings.findOneOrFail({ where: { bookingId } });
  }

  async findAll(query: BookingQueryDto, actor: AuthUser) {
    const qb = this.bookings.createQueryBuilder('b').leftJoinAndSelect('b.ticket', 't');
    if (actor.role !== UserRole.Admin) {
      qb.andWhere('b.customerId = :me', { me: actor.userId });
    } else if (query.customerId) {
      qb.andWhere('b.customerId = :customerId', { customerId: query.customerId });
    }
    if (query.status) {
      qb.andWhere('b.status = :status', { status: query.status });
    }
    if (query.eventId) {
      qb.andWhere('t.eventId = :eventId', { eventId: query.eventId });
    }
    qb.orderBy('b.bookingDate', 'DESC')
      .addOrderBy('b.bookingId', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit);
    const [rows, total] = await qb.getManyAndCount();
    return paginate(rows, total, query.page, query.limit);
  }

  async findOne(bookingId: number, actor: AuthUser): Promise<Booking> {
    const booking = await this.bookings.findOne({
      where: { bookingId },
      relations: { ticket: { event: true }, payments: true, issuedTickets: true },
    });
    if (!booking) {
      throw new NotFoundException(`No booking exists with ID ${bookingId}`);
    }
    this.assertOwnerOrAdmin(booking, actor);
    return booking;
  }

  async findIssuedTickets(bookingId: number, actor: AuthUser) {
    const booking = await this.bookings.findOne({ where: { bookingId } });
    if (!booking) {
      throw new NotFoundException(`No booking exists with ID ${bookingId}`);
    }
    this.assertOwnerOrAdmin(booking, actor);
    const data = await this.issuedTickets.find({ where: { bookingId }, order: { issuedTicketId: 'ASC' } });
    return { data };
  }

  async update(bookingId: number, dto: UpdateBookingDto, actor: AuthUser): Promise<Booking> {
    if (dto.status === undefined && dto.quantity === undefined) {
      throw new BadRequestException('Provide at least one field to update: status or quantity');
    }
    const isAdmin = actor.role === UserRole.Admin;

    await this.dataSource.transaction(async (manager) => {
      const booking = await manager
        .getRepository(Booking)
        .createQueryBuilder('b')
        .setLock('pessimistic_write')
        .where('b.bookingId = :id', { id: bookingId })
        .getOne();
      if (!booking) {
        throw new NotFoundException(`No booking exists with ID ${bookingId}`);
      }
      this.assertOwnerOrAdmin(booking, actor);

      if (dto.quantity !== undefined && dto.quantity !== booking.quantity) {
        if (booking.status !== BookingStatus.Pending) {
          throw new ConflictException('Quantity can only be changed while the booking is Pending');
        }
        if (await hasOpenPayment(manager, bookingId)) {
          throw new ConflictException('Quantity cannot be changed after a payment has been submitted');
        }
        const ticket = await manager
          .getRepository(Ticket)
          .createQueryBuilder('t')
          .setLock('pessimistic_write')
          .where('t.ticketId = :id', { id: booking.ticketId })
          .getOne();
        const difference = dto.quantity - booking.quantity;
        if (difference > ticket.quantityAvailable) {
          throw new ConflictException(`Only ${ticket.quantityAvailable} more ticket(s) remain for this ticket type`);
        }
        ticket.quantityAvailable -= difference;
        await manager.save(ticket);
        booking.quantity = dto.quantity;
        booking.totalAmount = money(ticket.price * dto.quantity);
        await manager.save(booking);
      }

      if (dto.status !== undefined) {
        if (dto.status === booking.status) {
          throw new ConflictException(`Booking is already ${booking.status}`);
        }
        if (!isAdmin && dto.status !== BookingStatus.Cancelled) {
          throw new ForbiddenException('Customers can only cancel their bookings');
        }
        if (!ALLOWED_TRANSITIONS[booking.status].includes(dto.status)) {
          throw new ConflictException(`Booking cannot be changed from ${booking.status} to ${dto.status}`);
        }
        if (dto.status === BookingStatus.Cancelled) {
          await cancelBooking(manager, booking);
        } else {
          booking.status = dto.status;
          await manager.save(booking);
          if (dto.status === BookingStatus.Confirmed) {
            await issueTickets(manager, booking);
          }
        }
      }
    });

    return this.findOne(bookingId, actor);
  }

  async remove(bookingId: number): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const booking = await manager.findOneBy(Booking, { bookingId });
      if (!booking) {
        throw new NotFoundException(`No booking exists with ID ${bookingId}`);
      }
      if (booking.status === BookingStatus.Pending || booking.status === BookingStatus.Confirmed) {
        await manager.increment(Ticket, { ticketId: booking.ticketId }, 'quantityAvailable', booking.quantity);
      }
      await manager.delete(Booking, { bookingId });
    });
  }

  private assertOwnerOrAdmin(booking: Booking, actor: AuthUser) {
    if (actor.role !== UserRole.Admin && booking.customerId !== actor.userId) {
      throw new ForbiddenException('You can only access your own bookings');
    }
  }
}
