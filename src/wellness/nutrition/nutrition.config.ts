import type {
  ExerciseIntensity,
  ExerciseType,
  MealPlanEntry,
  MealPlanFormat,
} from './nutrition.types';

export const NUTRITION_POLICY = {
  minimumCalories: 1200,
  everydayActivityFactor: 1.2,
  waterLitersPerKg: 0.035,
  proteinGramsPerKg: { default: 1.7, gainMuscle: 2 },
  fatGramsPerKg: 0.8,
  deficit: { default: 15, min: 5, max: 25, step: 5 },
  exerciseMinutes: [30, 45, 60, 90],
  exerciseDays: [0, 1, 2, 3, 4, 5, 6, 7],
} as const;

export const EXERCISE_MET: Record<
  Exclude<ExerciseType, 'none'>,
  Record<ExerciseIntensity, number>
> = {
  cardio: { light: 4, moderate: 5, intense: 9 },
  strength: { light: 3, moderate: 3.5, intense: 6 },
  mixed: { light: 3.5, moderate: 5, intense: 7.5 },
};

export const NUTRITION_OPTIONS = {
  exerciseTypes: [
    { value: 'none', label: 'Ninguno' },
    { value: 'cardio', label: 'Cardio' },
    { value: 'strength', label: 'Fuerza' },
    { value: 'mixed', label: 'Mixto' },
  ],
  exerciseIntensities: [
    { value: 'light', label: 'Ligera' },
    { value: 'moderate', label: 'Moderada' },
    { value: 'intense', label: 'Intensa' },
  ],
  sexes: [
    { value: 'male', label: 'Masculino (+5)' },
    { value: 'female', label: 'Femenino (−161)' },
  ],
  mealFormats: [
    { value: 'three', label: '3 comidas' },
    { value: 'six', label: '6 comidas' },
  ],
} as const;

export const MEAL_PLAN_TEMPLATES: Record<MealPlanFormat, MealPlanEntry[]> = {
  three: [
    {
      name: 'Desayuno',
      foods: [
        { foodId: 'egg-whole', amount: 2 },
        { foodId: 'oats-dry', amount: 50 },
        { foodId: 'banana', amount: 100 },
        { foodId: 'greek-yogurt-nonfat', amount: 150 },
      ],
    },
    {
      name: 'Almuerzo',
      foods: [
        { foodId: 'chicken-breast-roasted', amount: 160 },
        { foodId: 'rice-white-cooked', amount: 180 },
        { foodId: 'broccoli-cooked', amount: 120 },
        { foodId: 'avocado', amount: 60 },
      ],
    },
    {
      name: 'Cena',
      foods: [
        { foodId: 'salmon-atlantic-cooked', amount: 130 },
        { foodId: 'potato-boiled', amount: 200 },
        { foodId: 'spinach-raw', amount: 100 },
      ],
    },
  ],
  six: [
    {
      name: 'Comida 1 · Después de entrenar',
      foods: [
        { foodId: 'egg-whole', amount: 3 },
        { foodId: 'rice-white-cooked', amount: 100 },
        { foodId: 'broccoli-cooked', amount: 100 },
      ],
    },
    {
      name: 'Comida 2 · Yogur y fruta',
      foods: [
        { foodId: 'greek-yogurt-nonfat', amount: 180 },
        { foodId: 'strawberry', amount: 100 },
      ],
    },
    {
      name: 'Comida 3 · Almuerzo',
      foods: [
        { foodId: 'chicken-breast-raw', amount: 150 },
        { foodId: 'rice-white-cooked', amount: 100 },
        { foodId: 'broccoli-cooked', amount: 120 },
      ],
    },
    {
      name: 'Comida 4 · Merienda',
      foods: [
        { foodId: 'greek-yogurt-nonfat', amount: 180 },
        { foodId: 'oats-dry', amount: 30 },
      ],
    },
    {
      name: 'Comida 5 · Pescado y verduras',
      foods: [
        { foodId: 'tilapia-cooked', amount: 120 },
        { foodId: 'spinach-raw', amount: 100 },
      ],
    },
    {
      name: 'Comida 6 · Cena',
      foods: [
        { foodId: 'chicken-breast-raw', amount: 120 },
        { foodId: 'rice-white-cooked', amount: 100 },
        { foodId: 'broccoli-cooked', amount: 120 },
      ],
    },
  ],
};
