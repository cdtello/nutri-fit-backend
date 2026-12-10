import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('exercise_strength_entries')
@Index(['userId', 'exerciseId', 'recordedAt'])
export class ExerciseStrengthEntry {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ length: 20 })
  exerciseId!: string;

  @Column({ type: 'float' })
  maxWeightKg!: number;

  @CreateDateColumn()
  recordedAt!: Date;
}
