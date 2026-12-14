import { Module } from '@nestjs/common';
import { AchievementModule } from './achievements/achievement.module';
import { NutritionModule } from './nutrition/nutrition.module';
import { ProgressModule } from './progress/progress.module';
import { TrainingModule } from './training/training.module';
import { WorkoutSessionModule } from './workouts/workout-session.module';

@Module({
  imports: [
    TrainingModule,
    WorkoutSessionModule,
    ProgressModule,
    NutritionModule,
    AchievementModule,
  ],
})
export class WellnessModule {}
