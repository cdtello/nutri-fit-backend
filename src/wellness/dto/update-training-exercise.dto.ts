import { IsIn, IsOptional, IsString, Matches } from 'class-validator';

export class UpdateTrainingExerciseDto {
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}$/)
  replacementExerciseId?: string;

  @IsOptional()
  @IsIn(['progressive', 'constant', 'bodyweight', 'fixed'])
  loadMode?: 'progressive' | 'constant' | 'bodyweight' | 'fixed';
}
