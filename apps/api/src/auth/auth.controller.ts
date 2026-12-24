import { Body, Controller, Get, Post, Res } from '@nestjs/common';
import { Response } from 'express';
import { CurrentUser, RequestUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Public()
  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.login(dto);
    response.cookie(process.env.SESSION_COOKIE_NAME ?? 'lmcm_sid', result.accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.SESSION_COOKIE_SECURE === 'true',
      maxAge: result.expiresIn * 1000,
      path: '/',
    });
    // Le jeton reste dans un cookie HttpOnly pour le navigateur ; il n'est pas
    // renvoyé dans le JSON ni persisté par le frontend.
    const { accessToken: _accessToken, ...session } = result;
    return session;
  }

  @Get('me')
  me(@CurrentUser() user: RequestUser) {
    return user;
  }
}
