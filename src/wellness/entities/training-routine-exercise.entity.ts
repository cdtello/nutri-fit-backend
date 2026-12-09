import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TrainingRoutineBlock } from './training-routine-block.entity';

@Entity('training_routine_exercises')
@Index(['blockId', 'position'], { unique: true })
export class TrainingRoutineExercise {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  blockId!: number;

  @ManyToOne(() => TrainingRoutineBlock, (block) => block.exercises, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'blockId' })
  block!: TrainingRoutineBlock;

  @Column({ type: 'integer' })
  position!: number;

  @Column({ length: 20 })
  exerciseId!: string;

  @Column({ length: 160 })
  name!: string;

  @Column({ length: 220 })
  reps!: string;

  @Column({ type: 'text', nullable: true })
  variant?: string | null;
}
