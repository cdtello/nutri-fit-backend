import { Type } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString, Length, Max, Min, Matches } from 'class-validator';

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
  @IsIn(['lose_weight', 'gain_muscle', 'maintain', 'wellness'])
  fitnessGoal?: string;

  @IsOptional()
  @IsIn(['sedentary', 'light', 'moderate', 'active', 'very_active'])
  activityLevel?: string;

  @IsOptional()
  @IsIn(['none', 'cardio', 'strength', 'mixed'])
  exerciseType?: string;

  @IsOptional()
  @IsIn(['light', 'moderate', 'intense'])
  exerciseIntensity?: string;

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
  @IsIn(['none', 'treadmill', 'bike', 'elliptical'])
  cardioMachine?: string;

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
