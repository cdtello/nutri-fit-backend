import { Type } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

class MealFoodDto {
  @IsString()
  foodId!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0.1)
  @Max(5000)
  amount!: number;
}

export class SaveMealDto {
  @IsOptional()
  @IsString()
  @Length(1, 80)
  name?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MealFoodDto)
  foods?: MealFoodDto[];
}
