import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../../auth/auth.types';
import { SessionAuthGuard } from '../../auth/session-auth.guard';
import { MealPlanDto } from '../dto/meal-plan.dto';
import { NutritionQueryDto } from '../dto/nutrition-query.dto';
import { SaveMealDto } from '../dto/save-meal.dto';
import { NutritionService } from './nutrition.service';

@Controller('wellness')
@UseGuards(SessionAuthGuard)
export class NutritionController {
  constructor(private readonly nutritionService: NutritionService) {}

  @Get('nutrition')
  plan(
    @Req() request: AuthenticatedRequest,
    @Query() query: NutritionQueryDto,
  ) {
    return this.nutritionService.getPlan(request.authUser!.sub, query);
  }

  @Get('foods')
  foods() {
    return this.nutritionService.getFoodCatalog();
  }

  @Get('meals')
  meals(@Req() request: AuthenticatedRequest) {
    return this.nutritionService.listMeals(request.authUser!.sub);
  }

  @Post('meals')
  addMeal(@Req() request: AuthenticatedRequest, @Body() dto: SaveMealDto) {
    return this.nutritionService.addMeal(request.authUser!.sub, dto);
  }

  @Put('meals/:id')
  updateMeal(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SaveMealDto,
  ) {
    return this.nutritionService.updateMeal(request.authUser!.sub, id, dto);
  }

  @Delete('meals/:id')
  deleteMeal(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.nutritionService.deleteMeal(request.authUser!.sub, id);
  }

  @Post('meals/generate')
  generate(@Req() request: AuthenticatedRequest, @Body() dto: MealPlanDto) {
    return this.nutritionService.generateMealPlan(request.authUser!.sub, dto);
  }

  @Post('meals/rebalance')
  rebalance(@Req() request: AuthenticatedRequest, @Body() dto: MealPlanDto) {
    return this.nutritionService.rebalanceMealPlan(request.authUser!.sub, dto);
  }
}
