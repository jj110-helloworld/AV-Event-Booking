import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IssuedTicket } from './issued-ticket.entity';
import { IssuedTicketsController } from './issued-tickets.controller';
import { IssuedTicketsService } from './issued-tickets.service';

@Module({
  imports: [TypeOrmModule.forFeature([IssuedTicket])],
  controllers: [IssuedTicketsController],
  providers: [IssuedTicketsService],
})
export class IssuedTicketsModule {}
