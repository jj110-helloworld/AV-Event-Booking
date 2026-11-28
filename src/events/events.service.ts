import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Booking } from '../bookings/booking.entity';
import { EventStatus } from '../common/enums';
import { paginate } from '../common/paginate';
import { Ticket } from '../tickets/ticket.entity';
import { Venue } from '../venues/venue.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { EventQueryDto } from './dto/event-query.dto';
import { ReplaceEventDto } from './dto/replace-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { Event } from './event.entity';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event) private readonly events: Repository<Event>,
    @InjectRepository(Venue) private readonly venues: Repository<Venue>,
    @InjectRepository(Ticket) private readonly tickets: Repository<Ticket>,
    @InjectRepository(Booking) private readonly bookings: Repository<Booking>,
  ) {}

  async findAll(query: EventQueryDto) {
    const qb = this.events.createQueryBuilder('e');
    if (query.status) {
      qb.andWhere('e.status = :status', { status: query.status });
    } else {
      qb.andWhere('e.status != :draft', { draft: EventStatus.Draft });
    }
    if (query.category) {
      qb.andWhere('e.category = :category', { category: query.category });
    }
    if (query.venueId) {
      qb.andWhere('e.venueId = :venueId', { venueId: query.venueId });
    }
    if (query.search) {
      qb.andWhere('(e.eventName LIKE :s OR e.eventDescription LIKE :s)', { s: `%${query.search}%` });
    }
    qb.orderBy('e.eventDate', 'ASC')
      .addOrderBy('e.eventTime', 'ASC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit);
    const [rows, total] = await qb.getManyAndCount();
    return paginate(rows, total, query.page, query.limit);
  }

  async findOne(eventId: number): Promise<Event> {
    const event = await this.events.findOne({ where: { eventId }, relations: { venue: true, tickets: true } });
    if (!event) {
      throw new NotFoundException(`No event exists with ID ${eventId}`);
    }
    return event;
  }

  async findTickets(eventId: number) {
    await this.ensureExists(eventId);
    const data = await this.tickets.find({ where: { eventId }, order: { price: 'ASC' } });
    return { data };
  }

  async create(dto: CreateEventDto, adminId: number): Promise<Event> {
    await this.ensureVenue(dto.venueId);
    await this.ensureNotDuplicate(dto.eventName, dto.eventDate, dto.venueId);
    const event = this.events.create({ ...dto, userId: adminId });
    const saved = await this.events.save(event);
    return this.findOne(saved.eventId);
  }

  async replace(eventId: number, dto: ReplaceEventDto): Promise<Event> {
    const event = await this.ensureExists(eventId);
    await this.ensureVenue(dto.venueId);
    await this.ensureNotDuplicate(dto.eventName, dto.eventDate, dto.venueId, eventId);
    Object.assign(event, {
      eventName: dto.eventName,
      eventDescription: dto.eventDescription ?? null,
      category: dto.category,
      eventDate: dto.eventDate,
      eventTime: dto.eventTime,
      venueId: dto.venueId,
      status: dto.status,
    });
    await this.events.save(event);
    return this.findOne(eventId);
  }

  async update(eventId: number, dto: UpdateEventDto): Promise<Event> {
    const event = await this.ensureExists(eventId);
    if (dto.venueId) {
      await this.ensureVenue(dto.venueId);
    }
    const merged = { ...event, ...dto };
    await this.ensureNotDuplicate(merged.eventName, merged.eventDate, merged.venueId, eventId);
    Object.assign(event, dto);
    await this.events.save(event);
    return this.findOne(eventId);
  }

  async remove(eventId: number): Promise<void> {
    await this.ensureExists(eventId);
    const hasBookings = await this.bookings
      .createQueryBuilder('b')
      .innerJoin('b.ticket', 't')
      .where('t.eventId = :eventId', { eventId })
      .getExists();
    if (hasBookings) {
      throw new ConflictException('Event has existing bookings. Set its status to Cancelled instead.');
    }
    await this.events.delete(eventId);
  }

  private async ensureExists(eventId: number): Promise<Event> {
    const event = await this.events.findOne({ where: { eventId } });
    if (!event) {
      throw new NotFoundException(`No event exists with ID ${eventId}`);
    }
    return event;
  }

  private async ensureVenue(venueId: number) {
    if (!(await this.venues.exist({ where: { venueId } }))) {
      throw new NotFoundException(`No venue exists with ID ${venueId}`);
    }
  }

  private async ensureNotDuplicate(eventName: string, eventDate: string, venueId: number, excludeId?: number) {
    const duplicate = await this.events.exist({
      where: { eventName, eventDate, venueId, ...(excludeId ? { eventId: Not(excludeId) } : {}) },
    });
    if (duplicate) {
      throw new ConflictException('An event with the same name, date, and venue already exists');
    }
  }
}
