import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from '../../users/services/users.service';
import { ExerciseCatalogService } from '../exercise-catalog.service';
import { TrainingRoutineService } from '../training-routine.service';
import type { RoutineLoadMode } from '../training-routine.types';
import { ExerciseMax } from '../entities/exercise-max.entity';
import { ExerciseStrengthEntry } from '../entities/exercise-strength-entry.entity';
import { SaveExerciseMaxDto } from '../dto/save-exercise-max.dto';
import { UpdateTrainingExerciseDto } from '../dto/update-training-exercise.dto';
import { UpdateCardioPreferencesDto } from '../dto/update-cardio-preferences.dto';
import type {
  CardioHitLevel,
  CardioIntensity,
  CardioMode,
} from '../training-preferences.types';
import { TRAINING_PRESENTATION } from '../training-presentation.config';
import type { SaveTrainingDto } from '../dto/save-training.dto';
import { DEFAULT_TRAINING_SETTINGS } from '../training-defaults';

type LoadExercise = Record<string, unknown> & {
  id: string;
  bodyPart?: string;
  equipment?: string;
  repetitions?: string;
  sets?: number;
  loadMode?: RoutineLoadMode;
  loadInstruction?: string;
};

type LoadBlock = Record<string, unknown> & {
  rounds?: number;
  exerciseIds?: string[];
  exerciseKeys?: string[];
};

type LoadSession = Record<string, unknown> & {
  exercises: LoadExercise[];
  blocks?: LoadBlock[];
  durationMinutes?: number;
  strengthMinutes?: number;
  estimatedCalories?: { min: number; max: number };
  strengthEstimatedCalories?: { min: number; max: number };
  cardio?: {
    machine: string;
    minutes: number;
    pace: string;
    estimatedCalories: { min: number; max: number };
  };
};

@Injectable()
export class TrainingService {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(ExerciseMax)
    private readonly exerciseMaxRepository: Repository<ExerciseMax>,
    @InjectRepository(ExerciseStrengthEntry)
    private readonly strengthRepository: Repository<ExerciseStrengthEntry>,
    private readonly exerciseCatalog: ExerciseCatalogService,
    private readonly trainingRoutine: TrainingRoutineService,
  ) {}

  async getTraining(userId: number) {
    const user = await this.requireCompleteProfile(userId);
    const type = user.exerciseType ?? DEFAULT_TRAINING_SETTINGS.type;
    const dayCount =
      type === 'none'
        ? 0
        : (user.exerciseDays ?? DEFAULT_TRAINING_SETTINGS.daysPerWeek);
    const minutes =
      user.exerciseMinutes ?? DEFAULT_TRAINING_SETTINGS.sessionMinutes;
    const intensity =
      user.exerciseIntensity ?? DEFAULT_TRAINING_SETTINGS.intensity;
    const cardioMachine =
      user.cardioMachine ?? DEFAULT_TRAINING_SETTINGS.cardioMachine;
    const cardioMode: CardioMode =
      user.trainingPreferences?.cardioMode ??
      DEFAULT_TRAINING_SETTINGS.cardioMode;
    const cardioIntensity: CardioIntensity =
      user.trainingPreferences?.cardioIntensity ??
      DEFAULT_TRAINING_SETTINGS.cardioIntensity;
    const storedCardioHitLevel = Number(
      user.trainingPreferences?.cardioHitLevel ??
        DEFAULT_TRAINING_SETTINGS.cardioHitLevel,
    );
    const cardioHitLevel: CardioHitLevel =
      storedCardioHitLevel >= 1 && storedCardioHitLevel <= 5
        ? (storedCardioHitLevel as CardioHitLevel)
        : DEFAULT_TRAINING_SETTINGS.cardioHitLevel;
    const cardioHitDuration =
      user.trainingPreferences?.cardioHitDuration ??
      DEFAULT_TRAINING_SETTINGS.cardioHitDuration;
    const routineDays =
      type === 'mixed' && dayCount > 0
        ? await this.trainingRoutine.getDefaultRoutine()
        : [];
    const rawSessions = routineDays.length
      ? this.exerciseCatalog.buildRoutinePlan(
          routineDays,
          dayCount,
          intensity,
          minutes,
          user.weightKg!,
          cardioMachine,
          user.trainingPreferences,
        )
      : this.exerciseCatalog.buildPlan(
          dayCount,
          type,
          intensity,
          minutes,
          user.weightKg!,
          cardioMachine,
          user.customTrainingExerciseIds,
        );
    const exerciseMaxes = await this.exerciseMaxRepository.find({
      where: { userId },
    });
    const maxByExercise = new Map(
      exerciseMaxes.map((entry) => [entry.exerciseId, entry.maxWeightKg]),
    );
    const sessions = (rawSessions as LoadSession[]).map((session) => {
      const enriched = this.addBlockCalorieEstimates({
        ...session,
        exercises: session.exercises.map((exercise) =>
          this.addWeightGuidance(exercise, maxByExercise.get(exercise.id)),
        ),
      });
      return session.cardio
        ? {
            ...enriched,
            cardio: {
              ...session.cardio,
              minutes:
                cardioMode === 'hiit' && session.cardio.machine === 'treadmill'
                  ? cardioHitDuration
                  : session.cardio.minutes,
              mode: cardioMode,
              intensity: cardioIntensity,
              hitLevel: cardioHitLevel,
              hitDuration: cardioHitDuration,
              intervals: this.exerciseCatalog.cardioGuide(
                session.cardio.machine,
                session.cardio.minutes,
                cardioMode,
                cardioIntensity,
                cardioHitLevel,
                cardioHitDuration,
              ),
            },
          }
        : enriched;
    });

    return {
      goal: user.fitnessGoal,
      type,
      daysPerWeek: dayCount,
      sessionMinutes: minutes,
      intensity,
      cardioMachine,
      cardioMode,
      cardioIntensity,
      cardioHitLevel,
      cardioHitDuration,
      cardioOptions: this.exerciseCatalog.cardioOptions(),
      presentation: TRAINING_PRESENTATION,
      sessions,
      notes: [
        'En los días de fuerza, incluye el calentamiento y los descansos dentro del bloque de fuerza. En los días mixtos, haz el cardio después.',
        'Los abdominales se programan 2 o 3 veces por semana, dejando recuperación entre sesiones.',
        'Detén el ejercicio si aparece dolor agudo o mareo.',
      ],
    };
  }

  async saveTraining(userId: number, body: SaveTrainingDto) {
    const cardioMachine = body.cardioMachine ?? 'none';
    const customTrainingExerciseIds = this.exerciseCatalog.validIds(
      Array.isArray(body.exerciseIds) ? body.exerciseIds : [],
    );
    await this.usersService.updateProfile(userId, {
      cardioMachine,
      customTrainingExerciseIds,
    });
    return this.getTraining(userId);
  }

  async updateTrainingExercise(
    userId: number,
    exerciseKey: string,
    dto: UpdateTrainingExerciseDto,
  ) {
    const user = await this.requireCompleteProfile(userId);
    const routine = await this.trainingRoutine.getDefaultRoutine();
    const match = /^d(\d+)-b(\d+)-e(\d+)$/.exec(exerciseKey);
    if (!match) throw new BadRequestException('Posición de ejercicio inválida');
    const day = routine[Number(match[1]) - 1];
    const block = day?.blocks[Number(match[2])];
    const source = block?.exercises[Number(match[3])];
    if (!source)
      throw new NotFoundException('Ejercicio de la rutina no encontrado');

    const preferences = user.trainingPreferences ?? {};
    const exerciseOverrides = { ...(preferences.exerciseOverrides ?? {}) };
    const loadModes = { ...(preferences.loadModes ?? {}) };

    if (dto.replacementExerciseId) {
      const current = this.exerciseCatalog.findById(source.exerciseId);
      const replacement = this.exerciseCatalog.findById(
        dto.replacementExerciseId,
      );
      if (
        !current ||
        !replacement ||
        !replacement.gifUrl ||
        replacement.bodyPart !== current.bodyPart ||
        replacement.target !== current.target
      ) {
        throw new BadRequestException(
          'El reemplazo debe ser de la misma categoría y tener animación',
        );
      }
      exerciseOverrides[exerciseKey] = replacement.id;
    }
    if (dto.loadMode) loadModes[exerciseKey] = dto.loadMode;

    await this.usersService.updateProfile(userId, {
      trainingPreferences: {
        ...preferences,
        exerciseOverrides,
        loadModes,
      },
    });
    return this.getTraining(userId);
  }

  async updateCardioPreferences(
    userId: number,
    dto: UpdateCardioPreferencesDto,
  ) {
    const user = await this.requireCompleteProfile(userId);
    const preferences = user.trainingPreferences ?? {};
    const selectedMachine = dto.machine ?? user.cardioMachine ?? 'treadmill';
    if (dto.mode === 'hiit' && selectedMachine !== 'treadmill') {
      throw new BadRequestException(
        'El cardio HIIT está disponible únicamente para caminadora',
      );
    }
    const selectedMode =
      selectedMachine === 'treadmill'
        ? (dto.mode ?? preferences.cardioMode ?? 'standard')
        : 'standard';
    await this.usersService.updateProfile(userId, {
      ...(dto.machine ? { cardioMachine: dto.machine } : {}),
      trainingPreferences: {
        ...preferences,
        cardioMode: selectedMode,
        ...(dto.intensity ? { cardioIntensity: dto.intensity } : {}),
        ...(dto.hitLevel !== undefined ? { cardioHitLevel: dto.hitLevel } : {}),
        ...(dto.hitDuration ? { cardioHitDuration: dto.hitDuration } : {}),
      },
    });
    return this.getTraining(userId);
  }

  async saveExerciseMax(
    userId: number,
    exerciseId: string,
    dto: SaveExerciseMaxDto,
  ) {
    const exercise = this.exerciseCatalog.findById(exerciseId);
    if (!exercise) throw new NotFoundException('Ejercicio no encontrado');

    let current = await this.exerciseMaxRepository.findOne({
      where: { userId, exerciseId },
    });
    const changed = !current || current.maxWeightKg !== dto.maxWeightKg;
    if (!current) {
      current = this.exerciseMaxRepository.create({ userId, exerciseId });
    }
    current.maxWeightKg = dto.maxWeightKg;
    const saved = await this.exerciseMaxRepository.save(current);

    if (changed) {
      await this.strengthRepository.save(
        this.strengthRepository.create({
          userId,
          exerciseId,
          maxWeightKg: dto.maxWeightKg,
        }),
      );
    }

    return {
      ...saved,
      exerciseName: exercise.name,
    };
  }

  async getStrengthProgress(userId: number) {
    const [entries, routine] = await Promise.all([
      this.strengthRepository.find({
        where: { userId },
        order: { recordedAt: 'ASC' },
      }),
      this.trainingRoutine.getDefaultRoutine(),
    ]);
    const routineNames = new Map(
      routine.flatMap((day) =>
        day.blocks.flatMap((block) =>
          block.exercises.map(
            (exercise) => [exercise.exerciseId, exercise.name] as const,
          ),
        ),
      ),
    );
    return entries.map((entry) => ({
      ...entry,
      exerciseName:
        routineNames.get(entry.exerciseId) ??
        this.exerciseCatalog.findById(entry.exerciseId)?.name ??
        entry.exerciseId,
    }));
  }

  private addWeightGuidance(exercise: LoadExercise, maxWeightKg?: number) {
    const bodyPart = exercise.bodyPart ?? '';
    const loadMode: RoutineLoadMode =
      exercise.loadMode ?? (bodyPart === 'cardio' ? 'bodyweight' : 'constant');
    const supportsWeight =
      loadMode === 'progressive' || loadMode === 'constant';
    if (!supportsWeight) {
      return { ...exercise, loadMode, supportsWeight: false };
    }

    const suggestedWeightsKg = maxWeightKg
      ? loadMode === 'progressive'
        ? this.buildWeightProgression(maxWeightKg, exercise.sets ?? 1)
        : Array.from(
            { length: Math.max(1, Math.trunc(exercise.sets ?? 1)) },
            () => maxWeightKg,
          )
      : [];

    return {
      ...exercise,
      loadMode,
      supportsWeight: true,
      maxWeightKg,
      suggestedWeightsKg,
    };
  }

  private addBlockCalorieEstimates(session: LoadSession) {
    if (!session.blocks?.length || !session.estimatedCalories) return session;

    const workByBlock = session.blocks.map((block) => {
      const exerciseCount =
        block.exerciseKeys?.length ?? block.exerciseIds?.length ?? 1;
      return Math.max(1, block.rounds ?? 1) * Math.max(1, exerciseCount);
    });
    const totalWork = workByBlock.reduce((sum, work) => sum + work, 0);
    const fallbackStrengthShare = session.durationMinutes
      ? Math.min(
          1,
          (session.strengthMinutes ?? session.durationMinutes) /
            session.durationMinutes,
        )
      : 1;
    const strengthCalories = session.strengthEstimatedCalories ?? {
      min: Math.round(session.estimatedCalories.min * fallbackStrengthShare),
      max: Math.round(session.estimatedCalories.max * fallbackStrengthShare),
    };

    return {
      ...session,
      blocks: session.blocks.map((block, index) => {
        const share = workByBlock[index] / totalWork;
        const estimatedCalories = {
          min: Math.max(1, Math.round(strengthCalories.min * share)),
          max: Math.max(1, Math.round(strengthCalories.max * share)),
        };
        const rounds = Math.max(1, block.rounds ?? 1);
        return {
          ...block,
          estimatedCalories,
          estimatedCaloriesPerRound: {
            min: Math.max(1, Math.round(estimatedCalories.min / rounds)),
            max: Math.max(1, Math.round(estimatedCalories.max / rounds)),
          },
        };
      }),
    };
  }

  private buildWeightProgression(maxWeightKg: number, sets: number) {
    const seriesCount = Math.max(1, Math.trunc(sets));
    const weights = Array.from({ length: seriesCount }, (_, index) => {
      if (index === seriesCount - 1) return maxWeightKg;
      const percentage = 1 - (seriesCount - 1 - index) * 0.1;
      return Math.max(5, Math.round((maxWeightKg * percentage) / 5) * 5);
    });

    for (let index = seriesCount - 2; index >= 0; index -= 1) {
      const highestPreviousWeight = weights[index + 1] - 5;
      weights[index] = Math.max(
        5,
        Math.min(weights[index], highestPreviousWeight),
      );
    }
    weights[seriesCount - 1] = maxWeightKg;
    return weights;
  }

  private async requireCompleteProfile(userId: number) {
    const user = await this.usersService.findActiveById(userId);
    if (!user) throw new BadRequestException('Usuario no encontrado');
    if (
      !user.fitnessGoal ||
      !user.activityLevel ||
      !user.age ||
      !user.heightCm ||
      !user.weightKg
    ) {
      throw new BadRequestException(
        'Completa objetivo, actividad, edad, estatura y peso en tu perfil',
      );
    }
    return user;
  }
}
