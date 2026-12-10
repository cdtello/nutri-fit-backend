import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FIT1_ROUTINE } from './fit1-routine.seed';
import { TrainingRoutine } from './entities/training-routine.entity';
import type { RoutineDay } from './training-routine.types';

export const DEFAULT_ROUTINE_SLUG = 'fit1';

const parseRestSeconds = (rest: string) => {
  const values = rest.match(/\d+/g)?.map(Number) ?? [];
  return values.length ? Math.max(...values) : undefined;
};

@Injectable()
export class TrainingRoutineService implements OnApplicationBootstrap {
  private readonly logger = new Logger(TrainingRoutineService.name);

  constructor(
    @InjectRepository(TrainingRoutine)
    private readonly routineRepository: Repository<TrainingRoutine>,
  ) {}

  async onApplicationBootstrap() {
    await this.seedDefaultRoutine();
  }

  private async seedDefaultRoutine() {
    const existing = await this.routineRepository.findOne({
      where: { slug: DEFAULT_ROUTINE_SLUG },
      relations: { days: { blocks: { exercises: true } } },
    });
    if (existing) {
      let changed = false;
      for (const day of existing.days) {
        const sourceDay = FIT1_ROUTINE[day.position];
        if (!sourceDay) continue;
        if (day.title !== sourceDay.title) {
          day.title = sourceDay.title;
          changed = true;
        }
        for (const block of day.blocks) {
          const sourceBlock = sourceDay.blocks[block.position];
          if (!sourceBlock) continue;
          const blockValues = {
            sets: sourceBlock.sets,
            restSeconds: parseRestSeconds(sourceBlock.rest) ?? null,
            restLabel: sourceBlock.rest,
            note: sourceBlock.note,
            loadMode: sourceBlock.load.mode,
            loadLabel: sourceBlock.load.label,
          };
          for (const [key, value] of Object.entries(blockValues)) {
            if (block[key as keyof typeof block] !== value) {
              Object.assign(block, { [key]: value });
              changed = true;
            }
          }
          const loadExerciseModes = sourceBlock.load.exerciseModes ?? null;
          if (
            JSON.stringify(block.loadExerciseModes ?? null) !==
            JSON.stringify(loadExerciseModes)
          ) {
            block.loadExerciseModes = loadExerciseModes;
            changed = true;
          }
          for (const exercise of block.exercises) {
            const sourceExercise = sourceBlock.exercises[exercise.position];
            if (!sourceExercise) continue;
            const exerciseValues = {
              exerciseId: sourceExercise.exerciseId,
              name: sourceExercise.name,
              reps: sourceExercise.reps,
              variant: sourceExercise.variant ?? null,
            };
            for (const [key, value] of Object.entries(exerciseValues)) {
              if (exercise[key as keyof typeof exercise] !== value) {
                Object.assign(exercise, { [key]: value });
                changed = true;
              }
            }
          }
        }
      }
      if (changed) {
        await this.routineRepository.save(existing);
        this.logger.log(
          'Rutina fit1 sincronizada con sus prescripciones de carga',
        );
      }
      return;
    }

    const routine = this.routineRepository.create({
      slug: DEFAULT_ROUTINE_SLUG,
      name: 'Rutina fit1',
      days: FIT1_ROUTINE.map((day, dayIndex) => ({
        position: dayIndex,
        title: day.title,
        blocks: day.blocks.map((block, blockIndex) => ({
          position: blockIndex,
          sets: block.sets,
          restSeconds: parseRestSeconds(block.rest),
          restLabel: block.rest,
          note: block.note,
          loadMode: block.load.mode,
          loadLabel: block.load.label,
          loadExerciseModes: block.load.exerciseModes ?? null,
          exercises: block.exercises.map((exercise, exerciseIndex) => ({
            position: exerciseIndex,
            exerciseId: exercise.exerciseId,
            name: exercise.name,
            reps: exercise.reps,
            variant: exercise.variant ?? null,
          })),
        })),
      })),
    });
    await this.routineRepository.save(routine);
    this.logger.log('Rutina de referencia fit1 sembrada en la base de datos');
  }

  async getDefaultRoutine(): Promise<RoutineDay[]> {
    const routine = await this.routineRepository.findOne({
      where: { slug: DEFAULT_ROUTINE_SLUG },
      relations: { days: { blocks: { exercises: true } } },
    });
    if (!routine) return [];

    return routine.days
      .sort((a, b) => a.position - b.position)
      .map((day) => ({
        title: day.title,
        blocks: day.blocks
          .sort((a, b) => a.position - b.position)
          .map((block) => ({
            sets: block.sets,
            rest: block.restLabel,
            note: block.note,
            load: {
              mode: block.loadMode,
              label: block.loadLabel,
              ...(block.loadExerciseModes
                ? { exerciseModes: block.loadExerciseModes }
                : {}),
            },
            exercises: block.exercises
              .sort((a, b) => a.position - b.position)
              .map((exercise) => ({
                exerciseId: exercise.exerciseId,
                name: exercise.name,
                reps: exercise.reps,
                ...(exercise.variant ? { variant: exercise.variant } : {}),
              })),
          })),
      }));
  }
}
