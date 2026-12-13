import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { ProgressEntry } from './entities/progress-entry.entity';
import { NutritionMeal } from './entities/nutrition-meal.entity';
import { TrainingRoutine } from './entities/training-routine.entity';
import { TrainingRoutineDay } from './entities/training-routine-day.entity';
import { TrainingRoutineBlock } from './entities/training-routine-block.entity';
import { TrainingRoutineExercise } from './entities/training-routine-exercise.entity';
import { WellnessController } from './wellness.controller';
import { WellnessService } from './wellness.service';
import { ExerciseCatalogService } from './exercise-catalog.service';
import { TrainingRoutineService } from './training-routine.service';
import { ExerciseMax } from './entities/exercise-max.entity';
import { ExerciseStrengthEntry } from './entities/exercise-strength-entry.entity';
import { WorkoutSession } from './entities/workout-session.entity';
import { NutritionService } from './nutrition/nutrition.service';
import { AchievementService } from './achievements/achievement.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProgressEntry,
      NutritionMeal,
      TrainingRoutine,
      TrainingRoutineDay,
      TrainingRoutineBlock,
      TrainingRoutineExercise,
      ExerciseMax,
      ExerciseStrengthEntry,
      WorkoutSession,
    ]),
    AuthModule,
    UsersModule,
  ],
  controllers: [WellnessController],
  providers: [
    WellnessService,
    NutritionService,
    ExerciseCatalogService,
    TrainingRoutineService,
    AchievementService,
  ],
})
export class WellnessModule {}
