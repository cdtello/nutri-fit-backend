import { Type } from 'class-transformer';
import { IsDivisibleBy, IsInt, Max, Min } from 'class-validator';

export class SaveExerciseMaxDto {
  @Type(() => Number)
  @IsInt()
  @IsDivisibleBy(5)
  @Min(5)
  @Max(1000)
  maxWeightKg!: number;
}
