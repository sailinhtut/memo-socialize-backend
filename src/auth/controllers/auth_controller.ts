import {
  Controller,
  Post,
  Body,
  Res,
  Req,
  HttpCode,
  HttpStatus,
  Headers,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import { AuthService } from '../services/auth_service';
import { Public } from '../decorators/public_decorator';
import { RegisterDto } from '../dtos/register_dto';
import { LoginDto } from '../dtos/login_dto';

const COOKIE_NAME = 'access_token';
const COOKIE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function isMobileClient(req: Request): boolean {
  return req.headers['x-client-type'] === 'mobile';
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.register(dto);

    if (isMobileClient(req)) {
      return result;
    }

    res.cookie(COOKIE_NAME, result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: COOKIE_TTL_MS,
    });

    return { user: result.user };
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(dto);

    if (isMobileClient(req)) {
      return result;
    }

    res.cookie(COOKIE_NAME, result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: COOKIE_TTL_MS,
    });

    return { user: result.user };
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    if (!isMobileClient(req)) {
      res.clearCookie(COOKIE_NAME);
    }
    return { message: 'Logged out successfully' };
  }
}
