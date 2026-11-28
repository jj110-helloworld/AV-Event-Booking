import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Event } from '../events/event.entity';

@Entity('venues')
export class Venue {
  @PrimaryGeneratedColumn()
  venueId: number;

  @Column({ length: 150, unique: true })
  venueName: string;

  @Column({ length: 255 })
  address: string;

  @Column({ type: 'int' })
  capacity: number;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;

  @OneToMany(() => Event, (event) => event.venue)
  events: Event[];
}
