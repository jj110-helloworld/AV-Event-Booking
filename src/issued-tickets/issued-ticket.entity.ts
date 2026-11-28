import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Booking } from '../bookings/booking.entity';
import { IssuedTicketStatus } from '../common/enums';

@Entity('issued_tickets')
export class IssuedTicket {
  @PrimaryGeneratedColumn()
  issuedTicketId: number;

  @Column()
  bookingId: number;

  @ManyToOne(() => Booking, (booking) => booking.issuedTickets, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'bookingId' })
  booking: Booking;

  @Column({ length: 50, unique: true })
  ticketCode: string;

  @Column({ type: 'enum', enum: IssuedTicketStatus, default: IssuedTicketStatus.Valid })
  status: IssuedTicketStatus;

  @CreateDateColumn({ type: 'datetime' })
  issuedAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;
}
