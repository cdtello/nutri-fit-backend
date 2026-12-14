import {
  ACTIVITY_LEVELS,
  FITNESS_GOALS,
  type ActivityLevel,
  type FitnessGoal,
} from './entities/user.entity';

const GOAL_LABELS: Record<FitnessGoal, string> = {
  lose_weight: 'Bajar grasa',
  gain_muscle: 'Ganar músculo',
  maintain: 'Mantener mi peso',
  wellness: 'Mejorar mi bienestar',
};

const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentario',
  light: 'Ligero',
  moderate: 'Moderado',
  active: 'Activo',
  very_active: 'Muy activo',
};

export const PROFILE_OPTIONS = {
  fitnessGoals: FITNESS_GOALS.map((value) => ({
    value,
    label: GOAL_LABELS[value],
  })),
  activityLevels: ACTIVITY_LEVELS.map((value) => ({
    value,
    label: ACTIVITY_LABELS[value],
  })),
} as const;
