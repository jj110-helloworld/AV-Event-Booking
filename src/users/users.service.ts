import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums';
import { paginate } from '../common/paginate';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserQueryDto } from './dto/user-query.dto';
import { User } from './user.entity';

export const SALT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  async register(dto: CreateUserDto, role: UserRole = UserRole.Customer): Promise<User> {
    const exists = await this.users.exist({ where: { email: dto.email } });
    if (exists) {
      throw new ConflictException('Email is already registered');
    }
    const user = this.users.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      phoneNumber: dto.phoneNumber ?? null,
      passwordHash: await bcrypt.hash(dto.password, SALT_ROUNDS),
      role,
    });
    const saved = await this.users.save(user);
    return this.findById(saved.userId);
  }

  async findAll(query: UserQueryDto) {
    const qb = this.users.createQueryBuilder('u');
    if (query.role) {
      qb.andWhere('u.role = :role', { role: query.role });
    }
    if (query.accountStatus) {
      qb.andWhere('u.accountStatus = :status', { status: query.accountStatus });
    }
    if (query.search) {
      qb.andWhere('(u.firstName LIKE :s OR u.lastName LIKE :s OR u.email LIKE :s)', { s: `%${query.search}%` });
    }
    qb.orderBy('u.userId', 'ASC').skip((query.page - 1) * query.limit).take(query.limit);
    const [rows, total] = await qb.getManyAndCount();
    return paginate(rows, total, query.page, query.limit);
  }

  async findById(userId: number): Promise<User> {
    const user = await this.users.findOne({ where: { userId } });
    if (!user) {
      throw new NotFoundException(`No customer exists with ID ${userId}`);
    }
    return user;
  }

  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email: email.trim().toLowerCase() })
      .getOne();
  }

  async findOneForActor(userId: number, actor: AuthUser): Promise<User> {
    this.assertOwnerOrAdmin(userId, actor);
    return this.findById(userId);
  }

  async update(userId: number, dto: UpdateUserDto, actor: AuthUser): Promise<User> {
    this.assertOwnerOrAdmin(userId, actor);
    const user = await this.findById(userId);

    if ((dto.role !== undefined || dto.accountStatus !== undefined) && actor.role !== UserRole.Admin) {
      throw new ForbiddenException('Only administrators can change role or account status');
    }
    if (actor.userId === userId && actor.role === UserRole.Admin && dto.role === UserRole.Customer) {
      throw new ForbiddenException('Administrators cannot remove their own admin role');
    }
    if (dto.email && dto.email !== user.email) {
      const taken = await this.users.exist({ where: { email: dto.email } });
      if (taken) {
        throw new ConflictException('Email is already registered');
      }
      user.email = dto.email;
    }
    if (dto.firstName !== undefined) user.firstName = dto.firstName;
    if (dto.lastName !== undefined) user.lastName = dto.lastName;
    if (dto.phoneNumber !== undefined) user.phoneNumber = dto.phoneNumber;
    if (dto.role !== undefined) user.role = dto.role;
    if (dto.accountStatus !== undefined) user.accountStatus = dto.accountStatus;
    if (dto.password) {
      user.passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    }
    await this.users.save(user);
    return this.findById(userId);
  }

  async remove(userId: number, actor: AuthUser): Promise<void> {
    if (actor.userId === userId) {
      throw new ForbiddenException('You cannot delete your own account');
    }
    const user = await this.users.findOne({ where: { userId }, relations: { bookings: true, eventsManaged: true } });
    if (!user) {
      throw new NotFoundException(`No customer exists with ID ${userId}`);
    }
    if (user.bookings.length > 0 || user.eventsManaged.length > 0) {
      throw new ConflictException('Account has existing bookings or events. Disable the account instead.');
    }
    await this.users.delete(userId);
  }

  private assertOwnerOrAdmin(userId: number, actor: AuthUser) {
    if (actor.role !== UserRole.Admin && actor.userId !== userId) {
      throw new ForbiddenException('You can only access your own account');
    }
  }
}
