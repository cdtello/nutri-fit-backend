import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  BASAL_SEXES,
  EXERCISE_INTENSITIES,
  EXERCISE_TYPES,
  type BasalSex,
  type ExerciseIntensity,
  type ExerciseType,
} from '../nutrition/nutrition.types';

export class NutritionQueryDto {
  @IsOptional()
  @IsIn(BASAL_SEXES)
  sex: BasalSex = 'male';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(5)
  @Max(25)
  deficit = 15;

  @IsOptional()
  @IsIn(EXERCISE_TYPES)
  exerciseType?: ExerciseType;

  @IsOptional()
  @IsIn(EXERCISE_INTENSITIES)
  exerciseIntensity?: ExerciseIntensity;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(240)
  exerciseMinutes?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(7)
  exerciseDays?: number;
}
