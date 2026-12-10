import type { RoutineLoadMode } from './training-routine.types';

export type CardioMode = 'standard' | 'hiit';
export type CardioIntensity = 'low' | 'moderate' | 'high';

export type TrainingPreferences = {
  exerciseOverrides?: Record<string, string>;
  loadModes?: Record<string, RoutineLoadMode>;
  cardioMode?: CardioMode;
  cardioIntensity?: CardioIntensity;
  cardioHitLevel?: 0 | 1 | 2 | 3 | 4 | 5;
  cardioHitDuration?: 10 | 15 | 25;
};
