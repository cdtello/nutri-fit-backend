import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('exercise_strength_entries')
@Index(['userId', 'exerciseId', 'recordedAt'])
export class ExerciseStrengthEntry {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @Column({ length: 20 })
  exerciseId!: string;

  @Column({ type: 'float' })
  maxWeightKg!: number;

  @CreateDateColumn()
  recordedAt!: Date;
}
