import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../../auth/auth.types';
import { SessionAuthGuard } from '../../auth/session-auth.guard';
import { StartWorkoutSessionDto } from '../dto/start-workout-session.dto';
import { UpdateWorkoutBlockDto } from '../dto/update-workout-block.dto';
import { WorkoutSessionService } from './workout-session.service';

@Controller('wellness/workout-sessions')
@UseGuards(SessionAuthGuard)
export class WorkoutSessionController {
  constructor(private readonly workoutSessions: WorkoutSessionService) {}

  @Post()
  start(
    @Req() request: AuthenticatedRequest,
    @Body() dto: StartWorkoutSessionDto,
  ) {
    return this.workoutSessions.start(request.authUser!.sub, dto);
  }

  @Put(':id/blocks/:blockKey')
  updateBlock(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('blockKey') blockKey: string,
    @Body() dto: UpdateWorkoutBlockDto,
  ) {
    return this.workoutSessions.updateBlock(
      request.authUser!.sub,
      id,
      blockKey,
      dto.status,
    );
  }

  @Post(':id/finish')
  finish(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.workoutSessions.finish(request.authUser!.sub, id);
  }

  @Post(':id/reset')
  reset(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.workoutSessions.reset(request.authUser!.sub, id);
  }
}
