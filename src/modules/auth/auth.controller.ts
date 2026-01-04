import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
} from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { createSuccessResponse } from '@common/helpers/response.helper';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return createSuccessResponse(await this.authService.register(registerDto));
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return createSuccessResponse(await this.authService.login(loginDto));
  }

  @Post('refresh')
  async refresh(@Body('refresh_token') refreshToken: string) {
    return createSuccessResponse(
      await this.authService.refreshToken(refreshToken),
    );
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@Request() req: ExpressRequest & { user: { sub: string } }) {
    return createSuccessResponse(await this.authService.logout(req.user.sub));
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Request() req: ExpressRequest & { user: { sub: string } }) {
    return createSuccessResponse(
      await this.authService.validateUser(req.user.sub),
    );
  }
}
