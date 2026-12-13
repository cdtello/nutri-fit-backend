import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from '../../users/services/users.service';
import { DEFAULT_TRAINING_SETTINGS } from '../training-defaults';
import { WorkoutSession } from '../entities/workout-session.entity';
import { calculateAchievementSummary } from './achievement-policy';

@Injectable()
export class AchievementService {
  constructor(
    @InjectRepository(WorkoutSession)
    private readonly workoutSessionRepository: Repository<WorkoutSession>,
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
  ) {}

  async getSummary(userId: number) {
    const user = await this.usersService.findActiveById(userId);
    if (!user) throw new NotFoundException('Usuario no encontrado');
    const sessions = await this.workoutSessionRepository.find({
      where: { userId },
      order: { workoutDate: 'ASC', id: 'ASC' },
    });
    const now = new Date();
    const timeZone = this.configService.get<string>(
      'APP_TIME_ZONE',
      'America/Bogota',
    );
    const minimumCompletionPercentage = Number(
      this.configService.get<string>(
        'ACHIEVEMENT_MIN_COMPLETION_PERCENTAGE',
        '50',
      ),
    );

    return calculateAchievementSummary({
      sessions,
      asOfDate: localDate(now, timeZone),
      generatedAt: now.toISOString(),
      scheduledDaysPerWeek:
        user.exerciseDays ?? DEFAULT_TRAINING_SETTINGS.daysPerWeek,
      minimumCompletionPercentage,
    });
  }
}

function localDate(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
