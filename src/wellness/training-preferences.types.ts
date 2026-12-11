import type { RoutineLoadMode } from './training-routine.types';

export type CardioMode = 'standard' | 'hiit';
export type CardioIntensity = 'low' | 'moderate' | 'high';
export type CardioHitLevel = 1 | 2 | 3 | 4 | 5;

export type TrainingPreferences = {
  exerciseOverrides?: Record<string, string>;
  loadModes?: Record<string, RoutineLoadMode>;
  cardioMode?: CardioMode;
  cardioIntensity?: CardioIntensity;
  cardioHitLevel?: CardioHitLevel;
  cardioHitDuration?: 10 | 15 | 25;
};
