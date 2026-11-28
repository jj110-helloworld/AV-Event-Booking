import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Booking } from '../bookings/booking.entity';
import { decimalTransformer } from '../common/decimal.transformer';
import { PaymentMethod, PaymentStatus } from '../common/enums';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn()
  paymentId: number;

  @Column()
  bookingId: number;

  @ManyToOne(() => Booking, (booking) => booking.payments, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'bookingId' })
  booking: Booking;

  @Column({ type: 'datetime', nullable: true })
  paymentDate: Date | null;

  @Column({ type: 'enum', enum: PaymentMethod })
  paymentMethod: PaymentMethod;

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  amount: number;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.Pending })
  status: PaymentStatus;

  @Column({ type: 'varchar', length: 100, unique: true, nullable: true })
  transactionReference: string | null;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;
}
