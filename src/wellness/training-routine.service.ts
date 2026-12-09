import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FIT1_ROUTINE } from './fit1-routine.seed';
import { TrainingRoutine } from './entities/training-routine.entity';
import type { RoutineDay } from './training-routine.types';

export const DEFAULT_ROUTINE_SLUG = 'fit1';

const parseRestSeconds = (rest: string) => {
  const match = rest.match(/\d+/);
  return match ? Number(match[0]) : undefined;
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
    const exists = await this.routineRepository.exist({
      where: { slug: DEFAULT_ROUTINE_SLUG },
    });
    if (exists) return;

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
