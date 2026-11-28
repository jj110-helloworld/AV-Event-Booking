import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { AccountStatus } from '../common/enums';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { TokenBlacklistService } from './token-blacklist.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly blacklist: TokenBlacklistService,
  ) {}

  register(dto: CreateUserDto) {
    return this.usersService.register(dto);
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    const valid = user ? await bcrypt.compare(dto.password, user.passwordHash) : false;
    if (!user || !valid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (user.accountStatus !== AccountStatus.Active) {
      throw new ForbiddenException('Account is disabled. Please contact the administrator.');
    }
    const expiresIn = Number(this.config.get('JWT_EXPIRES_IN', 3600));
    const accessToken = await this.jwtService.signAsync(
      { sub: user.userId, email: user.email, role: user.role },
      { expiresIn },
    );
    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
      user: await this.usersService.findById(user.userId),
    };
  }

  me(actor: AuthUser) {
    return this.usersService.findById(actor.userId);
  }

  logout(actor: AuthUser) {
    this.blacklist.revoke(actor.token, actor.exp);
    return { message: 'Logged out successfully. The access token has been revoked.' };
  }
}
