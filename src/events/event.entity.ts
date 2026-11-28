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
import { EventStatus } from '../common/enums';
import { Ticket } from '../tickets/ticket.entity';
import { User } from '../users/user.entity';
import { Venue } from '../venues/venue.entity';

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn()
  eventId: number;

  @Column({ length: 100 })
  eventName: string;

  @Column({ type: 'text', nullable: true })
  eventDescription: string | null;

  @Column({ length: 50 })
  category: string;

  @Column({ type: 'date' })
  eventDate: string;

  @Column({ type: 'time' })
  eventTime: string;

  @Column({ type: 'enum', enum: EventStatus, default: EventStatus.Published })
  status: EventStatus;

  @Column()
  venueId: number;

  @ManyToOne(() => Venue, (venue) => venue.events, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'venueId' })
  venue: Venue;

  @Column()
  userId: number;

  @ManyToOne(() => User, (user) => user.eventsManaged, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'userId' })
  createdBy: User;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;

  @OneToMany(() => Ticket, (ticket) => ticket.event)
  tickets: Ticket[];
}
