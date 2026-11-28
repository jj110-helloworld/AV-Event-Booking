import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { AccountStatus, UserRole } from '../common/enums';
import { UsersService } from '../users/users.service';
import { TokenBlacklistService } from './token-blacklist.service';

interface JwtPayload {
  sub: number;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly usersService: UsersService,
    private readonly blacklist: TokenBlacklistService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET', 'change-this-secret-key-for-itec116'),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: JwtPayload): Promise<AuthUser> {
    const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
    if (!token || this.blacklist.isRevoked(token)) {
      throw new UnauthorizedException('Token has been revoked. Please log in again.');
    }
    const user = await this.usersService.findById(payload.sub).catch(() => null);
    if (!user || user.accountStatus !== AccountStatus.Active) {
      throw new UnauthorizedException('Account is no longer active');
    }
    return { userId: user.userId, email: user.email, role: user.role, token, exp: payload.exp };
  }
}
