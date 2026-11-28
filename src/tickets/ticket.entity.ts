import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Booking } from '../bookings/booking.entity';
import { decimalTransformer } from '../common/decimal.transformer';
import { Event } from '../events/event.entity';

@Entity('tickets')
@Unique('uq_ticket_event_type', ['eventId', 'ticketType'])
export class Ticket {
  @PrimaryGeneratedColumn()
  ticketId: number;

  @Column()
  eventId: number;

  @ManyToOne(() => Event, (event) => event.tickets, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'eventId' })
  event: Event;

  @Column({ length: 30 })
  ticketType: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  price: number;

  @Column({ type: 'int' })
  quantityAvailable: number;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;

  @OneToMany(() => Booking, (booking) => booking.ticket)
  bookings: Booking[];
}
