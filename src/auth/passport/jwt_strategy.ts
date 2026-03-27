import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { UserService } from 'src/domains/user/services/user_services';
import { UserResponse } from 'src/domains/user/dtos/user_response';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly config: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.access_token ?? null,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET') as any,
    });
  }

  async validate(payload: { sub: string; email: string }) {
    if (!payload?.sub) throw new UnauthorizedException();

    const user = await this.userService.findById(payload.sub);
    if (!user) throw new UnauthorizedException();

    return new UserResponse(user);
  }
}
