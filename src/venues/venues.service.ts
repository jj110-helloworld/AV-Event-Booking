import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Event } from '../events/event.entity';
import { paginate } from '../common/paginate';
import { CreateVenueDto } from './dto/create-venue.dto';
import { UpdateVenueDto } from './dto/update-venue.dto';
import { VenueQueryDto } from './dto/venue-query.dto';
import { Venue } from './venue.entity';

@Injectable()
export class VenuesService {
  constructor(
    @InjectRepository(Venue) private readonly venues: Repository<Venue>,
    @InjectRepository(Event) private readonly events: Repository<Event>,
  ) {}

  async findAll(query: VenueQueryDto) {
    const qb = this.venues.createQueryBuilder('v');
    if (query.search) {
      qb.where('(v.venueName LIKE :s OR v.address LIKE :s)', { s: `%${query.search}%` });
    }
    qb.orderBy('v.venueId', 'ASC').skip((query.page - 1) * query.limit).take(query.limit);
    const [rows, total] = await qb.getManyAndCount();
    return paginate(rows, total, query.page, query.limit);
  }

  async findOne(venueId: number): Promise<Venue> {
    const venue = await this.venues.findOne({ where: { venueId } });
    if (!venue) {
      throw new NotFoundException(`No venue exists with ID ${venueId}`);
    }
    return venue;
  }

  async create(dto: CreateVenueDto): Promise<Venue> {
    if (await this.venues.exist({ where: { venueName: dto.venueName } })) {
      throw new ConflictException('A venue with this name already exists');
    }
    return this.venues.save(this.venues.create(dto));
  }

  async update(venueId: number, dto: UpdateVenueDto): Promise<Venue> {
    const venue = await this.findOne(venueId);
    if (dto.venueName && (await this.venues.exist({ where: { venueName: dto.venueName, venueId: Not(venueId) } }))) {
      throw new ConflictException('A venue with this name already exists');
    }
    Object.assign(venue, dto);
    return this.venues.save(venue);
  }

  async remove(venueId: number): Promise<void> {
    await this.findOne(venueId);
    if (await this.events.exist({ where: { venueId } })) {
      throw new ConflictException('Venue cannot be deleted because events are scheduled there');
    }
    await this.venues.delete(venueId);
  }
}
