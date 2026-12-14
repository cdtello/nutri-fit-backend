import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../auth/auth.types';
import { SessionAuthGuard } from '../../auth/session-auth.guard';
import { AchievementService } from './achievement.service';

@Controller('wellness/achievements')
@UseGuards(SessionAuthGuard)
export class AchievementController {
  constructor(private readonly achievementService: AchievementService) {}

  @Get('summary')
  summary(@Req() request: AuthenticatedRequest) {
    return this.achievementService.getSummary(request.authUser!.sub);
  }
}
