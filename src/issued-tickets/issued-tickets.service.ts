import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IssuedTicketStatus } from '../common/enums';
import { UpdateIssuedTicketDto } from './dto/update-issued-ticket.dto';
import { IssuedTicket } from './issued-ticket.entity';

@Injectable()
export class IssuedTicketsService {
  constructor(@InjectRepository(IssuedTicket) private readonly issued: Repository<IssuedTicket>) {}

  async verify(ticketCode: string): Promise<IssuedTicket> {
    const ticket = await this.issued.findOne({
      where: { ticketCode },
      relations: { booking: { ticket: { event: true }, customer: true } },
    });
    if (!ticket) {
      throw new NotFoundException(`No issued ticket exists with code ${ticketCode}`);
    }
    return ticket;
  }

  async updateStatus(ticketCode: string, dto: UpdateIssuedTicketDto): Promise<IssuedTicket> {
    const ticket = await this.issued.findOne({ where: { ticketCode } });
    if (!ticket) {
      throw new NotFoundException(`No issued ticket exists with code ${ticketCode}`);
    }
    if (ticket.status !== IssuedTicketStatus.Valid) {
      throw new ConflictException(`Ticket is already ${ticket.status}`);
    }
    if (dto.status === IssuedTicketStatus.Valid) {
      return ticket;
    }
    ticket.status = dto.status;
    return this.issued.save(ticket);
  }
}
