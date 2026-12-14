import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Put,
  Req,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../../auth/auth.types';
import { SessionAuthGuard } from '../../auth/session-auth.guard';
import { SaveExerciseMaxDto } from '../dto/save-exercise-max.dto';
import { SaveTrainingDto } from '../dto/save-training.dto';
import { UpdateCardioPreferencesDto } from '../dto/update-cardio-preferences.dto';
import { UpdateTrainingExerciseDto } from '../dto/update-training-exercise.dto';
import { ExerciseCatalogService } from '../exercise-catalog.service';
import { TrainingService } from './training.service';

@Controller('wellness')
@UseGuards(SessionAuthGuard)
export class TrainingController {
  constructor(
    private readonly trainingService: TrainingService,
    private readonly exerciseCatalog: ExerciseCatalogService,
  ) {}

  @Get('training')
  training(@Req() request: AuthenticatedRequest) {
    return this.trainingService.getTraining(request.authUser!.sub);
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
    return this.trainingService.saveTraining(request.authUser!.sub, body);
  }

  @Put('training/exercises/:exerciseKey')
  updateTrainingExercise(
    @Req() request: AuthenticatedRequest,
    @Param('exerciseKey') exerciseKey: string,
    @Body() dto: UpdateTrainingExerciseDto,
  ) {
    return this.trainingService.updateTrainingExercise(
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
    return this.trainingService.updateCardioPreferences(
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
    return this.trainingService.saveExerciseMax(
      request.authUser!.sub,
      exerciseId,
      dto,
    );
  }

  @Get('strength-progress')
  strengthProgress(@Req() request: AuthenticatedRequest) {
    return this.trainingService.getStrengthProgress(request.authUser!.sub);
  }

  @Get('exercise-media/:filename')
  @Header('Cache-Control', 'public, max-age=86400')
  exerciseMedia(@Param('filename') filename: string) {
    const media = this.exerciseCatalog.media(filename);
    return new StreamableFile(media.stream, { type: media.type });
  }
}
