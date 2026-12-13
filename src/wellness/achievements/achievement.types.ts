import type { WorkoutSessionStatus } from '../entities/workout-session.entity';

export type AchievementWorkout = {
  id: number;
  workoutDate: string;
  planDay: number;
  status: WorkoutSessionStatus;
  blocks: Array<{ status: 'pending' | 'done' | 'canceled' }>;
};

export type AchievementSessionSummary = {
  id: number;
  workoutDate: string;
  planDay: number;
  progressPercentage: number;
};

export type AchievementSummary = {
  asOfDate: string;
  generatedAt: string;
  daysTrained: number;
  currentStreak: number;
  bestStreak: number;
  lastEligibleSession: AchievementSessionSummary | null;
  policy: {
    minimumCompletionPercentage: number;
    scheduledDaysPerWeek: number;
    allowedRestDays: number;
  };
};
