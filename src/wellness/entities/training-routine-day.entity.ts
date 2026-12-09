import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TrainingRoutine } from './training-routine.entity';
import { TrainingRoutineBlock } from './training-routine-block.entity';

@Entity('training_routine_days')
@Index(['routineId', 'position'], { unique: true })
export class TrainingRoutineDay {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  routineId!: number;

  @ManyToOne(() => TrainingRoutine, (routine) => routine.days, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'routineId' })
  routine!: TrainingRoutine;

  @Column({ type: 'integer' })
  position!: number;

  @Column({ length: 120 })
  title!: string;

  @OneToMany(() => TrainingRoutineBlock, (block) => block.day, {
    cascade: true,
  })
  blocks!: TrainingRoutineBlock[];
}
