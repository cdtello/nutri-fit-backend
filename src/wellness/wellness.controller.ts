import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Header,
  Param,
  ParseEnumPipe,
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

enum BasalSex {
  Male = 'male',
  Female = 'female',
}

@Controller('wellness')
@UseGuards(SessionAuthGuard)
export class WellnessController {
  constructor(
    private readonly wellnessService: WellnessService,
    private readonly exerciseCatalog: ExerciseCatalogService,
  ) {}

  @Get('nutrition')
  nutrition(
    @Req() request: AuthenticatedRequest,
    @Query(
      'sex',
      new DefaultValuePipe(BasalSex.Male),
      new ParseEnumPipe(BasalSex),
    )
    sex: BasalSex,
  ) {
    return this.wellnessService.getPlan(request.authUser!.sub, sex);
  }

  @Get('foods')
  foods() {
    return this.wellnessService.getFoodCatalog();
  }

  @Get('meals')
  meals(@Req() request: AuthenticatedRequest) {
    return this.wellnessService.listMeals(request.authUser!.sub);
  }

  @Post('meals')
  addMeal(@Req() request: AuthenticatedRequest, @Body() dto: SaveMealDto) {
    return this.wellnessService.addMeal(request.authUser!.sub, dto);
  }

  @Put('meals/:id')
  updateMeal(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SaveMealDto,
  ) {
    return this.wellnessService.updateMeal(request.authUser!.sub, id, dto);
  }

  @Delete('meals/:id')
  deleteMeal(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.wellnessService.deleteMeal(request.authUser!.sub, id);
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
    @Body() body: { exerciseIds?: string[][]; cardioMachine?: string },
  ) {
    return this.wellnessService.saveTraining(request.authUser!.sub, body);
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
