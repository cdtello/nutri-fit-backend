import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../auth/auth.types';
import { SessionAuthGuard } from '../../auth/session-auth.guard';
import { CreateProgressDto } from '../dto/create-progress.dto';
import { ProgressService } from './progress.service';

@Controller('wellness/progress')
@UseGuards(SessionAuthGuard)
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get()
  list(@Req() request: AuthenticatedRequest) {
    return this.progressService.list(request.authUser!.sub);
  }

  @Post()
  add(@Req() request: AuthenticatedRequest, @Body() dto: CreateProgressDto) {
    return this.progressService.add(request.authUser!.sub, dto);
  }
}
