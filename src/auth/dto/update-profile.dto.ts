import { Type } from 'class-transformer';
import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
  Matches,
} from 'class-validator';
import {
  ACTIVITY_LEVELS,
  CARDIO_MACHINES,
  EXERCISE_INTENSITIES,
  EXERCISE_TYPES,
  FITNESS_GOALS,
  type ActivityLevel,
  type CardioMachine,
  type ExerciseIntensity,
  type ExerciseType,
  type FitnessGoal,
} from '../../users/entities/user.entity';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @Length(2, 100)
  name?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\+?[0-9]{7,15}$/)
  phone?: string;

  @IsOptional()
  @IsString()
  @Length(2, 100)
  location?: string;

  @IsOptional()
  @IsIn(FITNESS_GOALS)
  fitnessGoal?: FitnessGoal;

  @IsOptional()
  @IsIn(ACTIVITY_LEVELS)
  activityLevel?: ActivityLevel;

  @IsOptional()
  @IsIn(EXERCISE_TYPES)
  exerciseType?: ExerciseType;

  @IsOptional()
  @IsIn(EXERCISE_INTENSITIES)
  exerciseIntensity?: ExerciseIntensity;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(30)
  @Max(90)
  exerciseMinutes?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(7)
  exerciseDays?: number;

  @IsOptional()
  @IsIn(CARDIO_MACHINES)
  cardioMachine?: CardioMachine;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(13)
  @Max(100)
  age?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(100)
  @Max(250)
  heightCm?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(30)
  @Max(400)
  weightKg?: number;
}
