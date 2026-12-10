import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TrainingRoutineDay } from './training-routine-day.entity';
import { TrainingRoutineExercise } from './training-routine-exercise.entity';
import type { RoutineLoadMode } from '../training-routine.types';

@Entity('training_routine_blocks')
@Index(['dayId', 'position'], { unique: true })
export class TrainingRoutineBlock {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  dayId!: number;

  @ManyToOne(() => TrainingRoutineDay, (day) => day.blocks, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'dayId' })
  day!: TrainingRoutineDay;

  @Column({ type: 'integer' })
  position!: number;

  @Column({ type: 'integer' })
  sets!: number;

  @Column({ type: 'integer', nullable: true })
  restSeconds?: number | null;

  @Column({ length: 40 })
  restLabel!: string;

  @Column({ type: 'text' })
  note!: string;

  @Column({ length: 20, default: 'constant' })
  loadMode!: RoutineLoadMode;

  @Column({ length: 160, default: 'Mismo peso' })
  loadLabel!: string;

  @Column({ type: 'simple-json', nullable: true })
  loadExerciseModes?: Record<string, RoutineLoadMode> | null;

  @OneToMany(() => TrainingRoutineExercise, (exercise) => exercise.block, {
    cascade: true,
  })
  exercises!: TrainingRoutineExercise[];
}
