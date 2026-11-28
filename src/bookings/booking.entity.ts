import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { decimalTransformer } from '../common/decimal.transformer';
import { BookingStatus } from '../common/enums';
import { IssuedTicket } from '../issued-tickets/issued-ticket.entity';
import { Payment } from '../payments/payment.entity';
import { Ticket } from '../tickets/ticket.entity';
import { User } from '../users/user.entity';

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn()
  bookingId: number;

  @Column()
  customerId: number;

  @ManyToOne(() => User, (user) => user.bookings, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'customerId' })
  customer: User;

  @Column()
  ticketId: number;

  @ManyToOne(() => Ticket, (ticket) => ticket.bookings, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'ticketId' })
  ticket: Ticket;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  totalAmount: number;

  @CreateDateColumn({ type: 'datetime' })
  bookingDate: Date;

  @Column({ type: 'enum', enum: BookingStatus, default: BookingStatus.Pending })
  status: BookingStatus;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;

  @OneToMany(() => Payment, (payment) => payment.booking)
  payments: Payment[];

  @OneToMany(() => IssuedTicket, (issued) => issued.booking)
  issuedTickets: IssuedTicket[];
}
