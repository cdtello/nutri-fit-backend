import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type WorkoutBlockStatus = 'pending' | 'done' | 'canceled';
export type WorkoutSessionStatus = 'in_progress' | 'completed';
export type WorkoutBlockState = {
  key: string;
  status: WorkoutBlockStatus;
  updatedAt?: string;
};

@Entity('workout_sessions')
@Index(['userId', 'workoutDate', 'planDay'], { unique: true })
export class WorkoutSession {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @Column({ length: 10 })
  workoutDate!: string;

  @Column({ type: 'integer' })
  planDay!: number;

  @Column({ length: 20, default: 'in_progress' })
  status!: WorkoutSessionStatus;

  @Column({ type: 'simple-json', default: '[]' })
  blocks!: WorkoutBlockState[];

  @CreateDateColumn()
  startedAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column({ type: 'text', nullable: true })
  completedAt?: string | null;
}
