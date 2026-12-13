import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { CreateProgressDto } from './dto/create-progress.dto';
import { SaveMealDto } from './dto/save-meal.dto';
import { WellnessService } from './wellness.service';
import { ExerciseCatalogService } from './exercise-catalog.service';
import { SaveExerciseMaxDto } from './dto/save-exercise-max.dto';
import { StartWorkoutSessionDto } from './dto/start-workout-session.dto';
import { UpdateWorkoutBlockDto } from './dto/update-workout-block.dto';
import { UpdateTrainingExerciseDto } from './dto/update-training-exercise.dto';
import { UpdateCardioPreferencesDto } from './dto/update-cardio-preferences.dto';
import { NutritionService } from './nutrition/nutrition.service';
import { NutritionQueryDto } from './dto/nutrition-query.dto';
import { MealPlanDto } from './dto/meal-plan.dto';
import { SaveTrainingDto } from './dto/save-training.dto';
import { AchievementService } from './achievements/achievement.service';

@Controller('wellness')
@UseGuards(SessionAuthGuard)
export class WellnessController {
  constructor(
    private readonly wellnessService: WellnessService,
    private readonly exerciseCatalog: ExerciseCatalogService,
    private readonly nutritionService: NutritionService,
    private readonly achievementService: AchievementService,
  ) {}

  @Get('nutrition')
  nutrition(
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
  generateMealPlan(
    @Req() request: AuthenticatedRequest,
    @Body() dto: MealPlanDto,
  ) {
    return this.nutritionService.generateMealPlan(request.authUser!.sub, dto);
  }

  @Post('meals/rebalance')
  rebalanceMealPlan(
    @Req() request: AuthenticatedRequest,
    @Body() dto: MealPlanDto,
  ) {
    return this.nutritionService.rebalanceMealPlan(request.authUser!.sub, dto);
  }

  @Get('training')
  training(@Req() request: AuthenticatedRequest) {
    return this.wellnessService.getTraining(request.authUser!.sub);
  }

  @Get('exercises')
  exercises() {
    return this.exerciseCatalog.catalog();
  }

  @Put('training')
  saveTraining(
    @Req() request: AuthenticatedRequest,
    @Body() body: SaveTrainingDto,
  ) {
    return this.wellnessService.saveTraining(request.authUser!.sub, body);
  }

  @Put('training/exercises/:exerciseKey')
  updateTrainingExercise(
    @Req() request: AuthenticatedRequest,
    @Param('exerciseKey') exerciseKey: string,
    @Body() dto: UpdateTrainingExerciseDto,
  ) {
    return this.wellnessService.updateTrainingExercise(
      request.authUser!.sub,
      exerciseKey,
      dto,
    );
  }

  @Put('training/cardio')
  updateCardioPreferences(
    @Req() request: AuthenticatedRequest,
    @Body() dto: UpdateCardioPreferencesDto,
  ) {
    return this.wellnessService.updateCardioPreferences(
      request.authUser!.sub,
      dto,
    );
  }

  @Put('exercise-maxes/:exerciseId')
  saveExerciseMax(
    @Req() request: AuthenticatedRequest,
    @Param('exerciseId') exerciseId: string,
    @Body() dto: SaveExerciseMaxDto,
  ) {
    return this.wellnessService.saveExerciseMax(
      request.authUser!.sub,
      exerciseId,
      dto,
    );
  }

  @Get('strength-progress')
  strengthProgress(@Req() request: AuthenticatedRequest) {
    return this.wellnessService.getStrengthProgress(request.authUser!.sub);
  }

  @Get('achievements/summary')
  achievementSummary(@Req() request: AuthenticatedRequest) {
    return this.achievementService.getSummary(request.authUser!.sub);
  }

  @Post('workout-sessions')
  startWorkoutSession(
    @Req() request: AuthenticatedRequest,
    @Body() dto: StartWorkoutSessionDto,
  ) {
    return this.wellnessService.startWorkoutSession(request.authUser!.sub, dto);
  }

  @Put('workout-sessions/:id/blocks/:blockKey')
  updateWorkoutBlock(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('blockKey') blockKey: string,
    @Body() dto: UpdateWorkoutBlockDto,
  ) {
    return this.wellnessService.updateWorkoutBlock(
      request.authUser!.sub,
      id,
      blockKey,
      dto.status,
    );
  }

  @Post('workout-sessions/:id/finish')
  finishWorkoutSession(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.wellnessService.finishWorkoutSession(request.authUser!.sub, id);
  }

  @Post('workout-sessions/:id/reset')
  resetWorkoutSession(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.wellnessService.resetWorkoutSession(request.authUser!.sub, id);
  }

  @Get('exercise-media/:filename')
  @Header('Cache-Control', 'public, max-age=86400')
  exerciseMedia(@Param('filename') filename: string) {
    const media = this.exerciseCatalog.media(filename);
    return new StreamableFile(media.stream, { type: media.type });
  }

  @Get('progress')
  progress(@Req() request: AuthenticatedRequest) {
    return this.wellnessService.listProgress(request.authUser!.sub);
  }

  @Post('progress')
  addProgress(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateProgressDto,
  ) {
    return this.wellnessService.addProgress(request.authUser!.sub, dto);
  }
}
