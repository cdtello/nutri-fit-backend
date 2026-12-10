import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export class UpdateCardioPreferencesDto {
  @IsOptional()
  @IsIn(['treadmill', 'bike', 'elliptical', 'stairs'])
  machine?: 'treadmill' | 'bike' | 'elliptical' | 'stairs';

  @IsOptional()
  @IsIn(['standard', 'hiit'])
  mode?: 'standard' | 'hiit';

  @IsOptional()
  @IsIn(['low', 'moderate', 'high'])
  intensity?: 'low' | 'moderate' | 'high';

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(5)
  hitLevel?: 0 | 1 | 2 | 3 | 4 | 5;

  @IsOptional()
  @IsIn([10, 15, 25])
  hitDuration?: 10 | 15 | 25;
}
