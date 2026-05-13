import {
  Controller,
  Post,
  Body,
  UseGuards,
  Res,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import type { Response } from 'express';
import { type RequestWithCookies } from 'src/types/request-with-cookies.type';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.register(dto);

    this.setCookie(res, tokens.refreshToken);

    return { accessToken: tokens.accessToken };
  }

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.login(dto);

    this.setCookie(res, tokens.refreshToken);

    return { accessToken: tokens.accessToken };
  }


  @Post('refresh')
@UseGuards(JwtAuthGuard)
async refresh(
  @CurrentUser('sub') userId: string,
  @Req() req: RequestWithCookies,
  @Res({ passthrough: true }) res: Response,
) {
  const refreshToken = req.cookies?.refresh_token;

  if (!refreshToken) {
    throw new UnauthorizedException('Refresh token missing');
  }

  const tokens = await this.authService.refresh(userId, refreshToken);

  this.setCookie(res, tokens.refreshToken);

  return { accessToken: tokens.accessToken };
}

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(
    @CurrentUser('sub') userId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.logout(userId);

    res.clearCookie('refresh_token');

    return { message: 'Logged out successfully' };
  }

  private setCookie(res: Response, refreshToken: string) {
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }
}
// adsfg
// adsfgas
// adsfgadg
// adsfgadadsffg
// adsfgadadsfg