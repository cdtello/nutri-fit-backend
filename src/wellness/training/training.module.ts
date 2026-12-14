import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../../auth/auth.module';
import { UsersModule } from '../../users/users.module';
import { ExerciseMax } from '../entities/exercise-max.entity';
import { ExerciseStrengthEntry } from '../entities/exercise-strength-entry.entity';
import { TrainingRoutine } from '../entities/training-routine.entity';
import { TrainingRoutineBlock } from '../entities/training-routine-block.entity';
import { TrainingRoutineDay } from '../entities/training-routine-day.entity';
import { TrainingRoutineExercise } from '../entities/training-routine-exercise.entity';
import { ExerciseCatalogService } from '../exercise-catalog.service';
import { TrainingRoutineService } from '../training-routine.service';
import { TrainingController } from './training.controller';
import { TrainingService } from './training.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ExerciseMax,
      ExerciseStrengthEntry,
      TrainingRoutine,
      TrainingRoutineDay,
      TrainingRoutineBlock,
      TrainingRoutineExercise,
    ]),
    UsersModule,
    AuthModule,
  ],
  controllers: [TrainingController],
  providers: [TrainingService, ExerciseCatalogService, TrainingRoutineService],
})
export class TrainingModule {}
