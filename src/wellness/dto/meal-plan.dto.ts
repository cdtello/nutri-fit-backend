import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  BASAL_SEXES,
  MEAL_PLAN_FORMATS,
  type BasalSex,
  type MealPlanFormat,
} from '../nutrition/nutrition.types';

export class MealPlanDto {
  @IsOptional()
  @IsIn(MEAL_PLAN_FORMATS)
  format: MealPlanFormat = 'three';

  @IsOptional()
  @IsIn(BASAL_SEXES)
  sex: BasalSex = 'male';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(5)
  @Max(25)
  deficit = 15;
}
