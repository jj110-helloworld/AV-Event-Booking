import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Booking } from '../bookings/booking.entity';
import { paginate } from '../common/paginate';
import { Event } from '../events/event.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { TicketQueryDto } from './dto/ticket-query.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { Ticket } from './ticket.entity';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket) private readonly tickets: Repository<Ticket>,
    @InjectRepository(Event) private readonly events: Repository<Event>,
    @InjectRepository(Booking) private readonly bookings: Repository<Booking>,
  ) {}

  async findAll(query: TicketQueryDto) {
    const [rows, total] = await this.tickets.findAndCount({
      where: query.eventId ? { eventId: query.eventId } : {},
      order: { ticketId: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return paginate(rows, total, query.page, query.limit);
  }

  async findOne(ticketId: number): Promise<Ticket> {
    const ticket = await this.tickets.findOne({ where: { ticketId }, relations: { event: true } });
    if (!ticket) {
      throw new NotFoundException(`No ticket exists with ID ${ticketId}`);
    }
    return ticket;
  }

  async create(dto: CreateTicketDto): Promise<Ticket> {
    if (!(await this.events.exist({ where: { eventId: dto.eventId } }))) {
      throw new NotFoundException(`No event exists with ID ${dto.eventId}`);
    }
    if (await this.tickets.exist({ where: { eventId: dto.eventId, ticketType: dto.ticketType } })) {
      throw new ConflictException('This ticket type already exists for the event');
    }
    return this.tickets.save(this.tickets.create(dto));
  }

  async update(ticketId: number, dto: UpdateTicketDto): Promise<Ticket> {
    const ticket = await this.tickets.findOne({ where: { ticketId } });
    if (!ticket) {
      throw new NotFoundException(`No ticket exists with ID ${ticketId}`);
    }
    if (
      dto.ticketType &&
      (await this.tickets.exist({
        where: { eventId: ticket.eventId, ticketType: dto.ticketType, ticketId: Not(ticketId) },
      }))
    ) {
      throw new ConflictException('This ticket type already exists for the event');
    }
    Object.assign(ticket, dto);
    return this.tickets.save(ticket);
  }

  async remove(ticketId: number): Promise<void> {
    if (!(await this.tickets.exist({ where: { ticketId } }))) {
      throw new NotFoundException(`No ticket exists with ID ${ticketId}`);
    }
    if (await this.bookings.exist({ where: { ticketId } })) {
      throw new ConflictException('Ticket type has existing bookings and cannot be deleted');
    }
    await this.tickets.delete(ticketId);
  }
}
