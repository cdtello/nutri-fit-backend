import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { TrainingPreferences } from '../../wellness/training-preferences.types';

export const USER_ROLES = [
  'Admin',
  'Trainer',
  'Nutritionist',
  'User',
  'Guest',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ['active', 'inactive'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const FITNESS_GOALS = [
  'lose_weight',
  'gain_muscle',
  'maintain',
  'wellness',
] as const;
export type FitnessGoal = (typeof FITNESS_GOALS)[number];

export const ACTIVITY_LEVELS = [
  'sedentary',
  'light',
  'moderate',
  'active',
  'very_active',
] as const;
export type ActivityLevel = (typeof ACTIVITY_LEVELS)[number];

export const EXERCISE_TYPES = ['none', 'cardio', 'strength', 'mixed'] as const;
export type ExerciseType = (typeof EXERCISE_TYPES)[number];

export const EXERCISE_INTENSITIES = ['light', 'moderate', 'intense'] as const;
export type ExerciseIntensity = (typeof EXERCISE_INTENSITIES)[number];

export const CARDIO_MACHINES = [
  'none',
  'treadmill',
  'bike',
  'elliptical',
  'stairs',
] as const;
export type CardioMachine = (typeof CARDIO_MACHINES)[number];

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 100 })
  name!: string;

  @Column({ unique: true, length: 254 })
  email!: string;

  @Column({ nullable: true, select: false })
  passwordHash?: string;

  @Column({ length: 30, default: 'User' })
  role!: UserRole;

  @Column({ nullable: true })
  avatar?: string;

  @Column({ length: 10, default: 'active' })
  status!: UserStatus;

  @CreateDateColumn()
  joinedDate!: Date;

  @Column({ type: 'text', nullable: true })
  bio?: string;

  @Column({ length: 30, nullable: true })
  phone?: string;

  @Column({ length: 100, nullable: true })
  location?: string;

  @Column({ type: 'simple-json', nullable: true })
  specialties?: string[];

  @Column({ length: 30, nullable: true })
  fitnessGoal?: FitnessGoal;

  @Column({ length: 30, nullable: true })
  activityLevel?: ActivityLevel;

  @Column({ length: 20, nullable: true })
  exerciseType?: ExerciseType;

  @Column({ length: 20, nullable: true })
  exerciseIntensity?: ExerciseIntensity;

  @Column({ type: 'integer', nullable: true })
  exerciseMinutes?: number;

  @Column({ type: 'integer', nullable: true })
  exerciseDays?: number;

  @Column({ length: 30, nullable: true })
  cardioMachine?: CardioMachine;

  @Column({ type: 'simple-json', nullable: true })
  customTrainingExerciseIds?: string[][];

  @Column({ type: 'simple-json', nullable: true })
  trainingPreferences?: TrainingPreferences;

  @Column({ type: 'integer', nullable: true })
  age?: number;

  @Column({ type: 'float', nullable: true })
  heightCm?: number;

  @Column({ type: 'float', nullable: true })
  weightKg?: number;
}
