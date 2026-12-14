import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { UsersService } from '../users/services/users.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { SessionAuthGuard } from './session-auth.guard';
import type { AuthenticatedRequest } from './auth.types';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { PROFILE_OPTIONS } from '../users/profile-options';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const user = await this.authService.register(
      dto.name,
      dto.email,
      dto.password,
    );
    this.setSessionCookie(response, this.authService.createSession(user));
    return user;
  }

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const user = await this.authService.login(dto.email, dto.password);
    this.setSessionCookie(response, this.authService.createSession(user));
    return user;
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) response: Response) {
    response.setHeader(
      'Set-Cookie',
      'nutrifit_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0',
    );
    return { success: true };
  }

  @Get('me')
  @UseGuards(SessionAuthGuard)
  async me(@Req() request: AuthenticatedRequest) {
    return this.usersService.findActiveById(request.authUser!.sub);
  }

  @Get('profile-options')
  @UseGuards(SessionAuthGuard)
  profileOptions() {
    return PROFILE_OPTIONS;
  }

  @Put('me')
  @UseGuards(SessionAuthGuard)
  async updateMe(
    @Req() request: AuthenticatedRequest,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(request.authUser!.sub, dto);
  }

  private setSessionCookie(response: Response, token: string): void {
    response.setHeader(
      'Set-Cookie',
      `nutrifit_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800`,
    );
  }
}
