import type { MealFoodEntry } from '../entities/nutrition-meal.entity';

export const BASAL_SEXES = ['male', 'female'] as const;
export type BasalSex = (typeof BASAL_SEXES)[number];

export const EXERCISE_TYPES = ['none', 'cardio', 'strength', 'mixed'] as const;
export type ExerciseType = (typeof EXERCISE_TYPES)[number];

export const EXERCISE_INTENSITIES = ['light', 'moderate', 'intense'] as const;
export type ExerciseIntensity = (typeof EXERCISE_INTENSITIES)[number];

export const MEAL_PLAN_FORMATS = ['three', 'six'] as const;
export type MealPlanFormat = (typeof MEAL_PLAN_FORMATS)[number];

export type NutritionTargets = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type MealPlanEntry = {
  name: string;
  foods: MealFoodEntry[];
};
