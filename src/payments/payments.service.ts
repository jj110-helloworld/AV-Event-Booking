import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'crypto';
import { DataSource, Repository } from 'typeorm';
import { Booking } from '../bookings/booking.entity';
import { cancelBooking, hasOpenPayment, issueTickets } from '../bookings/booking-lifecycle';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { BookingStatus, PaymentStatus, UserRole } from '../common/enums';
import { paginate } from '../common/paginate';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentQueryDto } from './dto/payment-query.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { Payment } from './payment.entity';

const ALLOWED_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  [PaymentStatus.Pending]: [PaymentStatus.Paid, PaymentStatus.Failed],
  [PaymentStatus.Paid]: [PaymentStatus.Refunded],
  [PaymentStatus.Failed]: [],
  [PaymentStatus.Refunded]: [],
};

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment) private readonly payments: Repository<Payment>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreatePaymentDto, actor: AuthUser): Promise<Payment> {
    const paymentId = await this.dataSource.transaction(async (manager) => {
      const booking = await manager
        .getRepository(Booking)
        .createQueryBuilder('b')
        .setLock('pessimistic_write')
        .where('b.bookingId = :id', { id: dto.bookingId })
        .getOne();
      if (!booking) {
        throw new NotFoundException(`No booking exists with ID ${dto.bookingId}`);
      }
      if (booking.customerId !== actor.userId) {
        throw new ForbiddenException('You can only pay for your own bookings');
      }
      if (booking.status !== BookingStatus.Pending) {
        throw new ConflictException(`Booking is ${booking.status} and is not awaiting payment`);
      }
      if (await hasOpenPayment(manager, booking.bookingId)) {
        throw new ConflictException('A payment has already been recorded for this booking');
      }
      if (Math.abs(dto.amount - booking.totalAmount) > 0.001) {
        throw new BadRequestException(`amount must equal the booking total of ${booking.totalAmount.toFixed(2)}`);
      }
      const reference = dto.transactionReference ?? this.generateReference();
      if (await manager.exists(Payment, { where: { transactionReference: reference } })) {
        throw new ConflictException('transactionReference has already been used');
      }
      const payment = manager.create(Payment, {
        bookingId: booking.bookingId,
        paymentMethod: dto.paymentMethod,
        amount: dto.amount,
        transactionReference: reference,
        status: PaymentStatus.Pending,
        paymentDate: new Date(),
      });
      const saved = await manager.save(payment);
      return saved.paymentId;
    });
    return this.payments.findOneByOrFail({ paymentId });
  }

  async findAll(query: PaymentQueryDto, actor: AuthUser) {
    const qb = this.payments.createQueryBuilder('p').innerJoin('p.booking', 'b');
    if (actor.role !== UserRole.Admin) {
      qb.andWhere('b.customerId = :me', { me: actor.userId });
    }
    if (query.status) {
      qb.andWhere('p.status = :status', { status: query.status });
    }
    if (query.bookingId) {
      qb.andWhere('p.bookingId = :bookingId', { bookingId: query.bookingId });
    }
    qb.orderBy('p.paymentId', 'DESC').skip((query.page - 1) * query.limit).take(query.limit);
    const [rows, total] = await qb.getManyAndCount();
    return paginate(rows, total, query.page, query.limit);
  }

  async findOne(paymentId: number, actor: AuthUser): Promise<Payment> {
    const payment = await this.payments.findOne({ where: { paymentId }, relations: { booking: true } });
    if (!payment) {
      throw new NotFoundException(`No payment exists with ID ${paymentId}`);
    }
    if (actor.role !== UserRole.Admin && payment.booking.customerId !== actor.userId) {
      throw new ForbiddenException('You can only view payments for your own bookings');
    }
    return payment;
  }

  async update(paymentId: number, dto: UpdatePaymentDto): Promise<Payment> {
    await this.dataSource.transaction(async (manager) => {
      const payment = await manager
        .getRepository(Payment)
        .createQueryBuilder('p')
        .setLock('pessimistic_write')
        .where('p.paymentId = :id', { id: paymentId })
        .getOne();
      if (!payment) {
        throw new NotFoundException(`No payment exists with ID ${paymentId}`);
      }
      if (payment.status === dto.status) {
        return;
      }
      if (!ALLOWED_TRANSITIONS[payment.status].includes(dto.status)) {
        throw new ConflictException(`Payment cannot be changed from ${payment.status} to ${dto.status}`);
      }
      const booking = await manager.findOneByOrFail(Booking, { bookingId: payment.bookingId });

      if (dto.status === PaymentStatus.Paid) {
        if (booking.status !== BookingStatus.Pending) {
          throw new ConflictException(`Booking is ${booking.status}; payment can no longer be confirmed`);
        }
        payment.status = PaymentStatus.Paid;
        payment.paymentDate = new Date();
        await manager.save(payment);
        booking.status = BookingStatus.Confirmed;
        await manager.save(booking);
        await issueTickets(manager, booking);
      } else if (dto.status === PaymentStatus.Refunded) {
        payment.status = PaymentStatus.Refunded;
        await manager.save(payment);
        if (booking.status !== BookingStatus.Cancelled) {
          await cancelBooking(manager, booking);
        }
      } else {
        payment.status = dto.status;
        await manager.save(payment);
      }
    });
    return this.payments.findOneByOrFail({ paymentId });
  }

  async remove(paymentId: number): Promise<void> {
    const payment = await this.payments.findOneBy({ paymentId });
    if (!payment) {
      throw new NotFoundException(`No payment exists with ID ${paymentId}`);
    }
    if (payment.status === PaymentStatus.Paid) {
      throw new ConflictException('Paid payments cannot be deleted. Refund the payment instead.');
    }
    await this.payments.delete(paymentId);
  }

  private generateReference(): string {
    return `TXN-${new Date().getFullYear()}-${randomBytes(4).toString('hex').toUpperCase()}`;
  }
}
