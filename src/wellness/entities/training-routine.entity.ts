import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { TrainingRoutineDay } from './training-routine-day.entity';

@Entity('training_routines')
export class TrainingRoutine {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true, length: 60 })
  slug!: string;

  @Column({ length: 120 })
  name!: string;

  @OneToMany(() => TrainingRoutineDay, (day) => day.routine, {
    cascade: true,
  })
  days!: TrainingRoutineDay[];
}
