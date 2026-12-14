import type { User } from '../../users/entities/user.entity';
import {
  EXERCISE_MET,
  NUTRITION_OPTIONS,
  NUTRITION_POLICY,
} from './nutrition.config';
import type {
  BasalSex,
  ExerciseIntensity,
  ExerciseType,
  NutritionTargets,
} from './nutrition.types';

export type NutritionCalculationInput = {
  sex: BasalSex;
  deficit: number;
  exerciseType?: ExerciseType;
  exerciseIntensity?: ExerciseIntensity;
  exerciseMinutes?: number;
  exerciseDays?: number;
};

const validExerciseType = (value?: string): value is ExerciseType =>
  value === 'none' ||
  value === 'cardio' ||
  value === 'strength' ||
  value === 'mixed';

const validExerciseIntensity = (value?: string): value is ExerciseIntensity =>
  value === 'light' || value === 'moderate' || value === 'intense';

export function calculateNutritionPlan(
  user: User,
  input: NutritionCalculationInput,
) {
  const weightKg = user.weightKg!;
  const heightCm = user.heightCm!;
  const age = user.age!;
  const sexAdjustment = input.sex === 'male' ? 5 : -161;
  const basalCalories = Math.round(
    10 * weightKg + 6.25 * heightCm - 5 * age + sexAdjustment,
  );
  const exerciseType =
    input.exerciseType ??
    (validExerciseType(user.exerciseType) ? user.exerciseType : 'none');
  const exerciseIntensity =
    input.exerciseIntensity ??
    (validExerciseIntensity(user.exerciseIntensity)
      ? user.exerciseIntensity
      : 'moderate');
  const exerciseMinutes = input.exerciseMinutes ?? user.exerciseMinutes ?? 45;
  const exerciseDays =
    exerciseType === 'none'
      ? 0
      : (input.exerciseDays ?? user.exerciseDays ?? 0);
  const met =
    exerciseType === 'none' ? 1 : EXERCISE_MET[exerciseType][exerciseIntensity];
  const sessionCalories = Math.round(
    Math.max(0, met - 1) * weightKg * (exerciseMinutes / 60),
  );
  const weeklyCalories = sessionCalories * exerciseDays;
  const averageDailyCalories = Math.round(weeklyCalories / 7);
  const baseDailyCalories = Math.round(
    basalCalories * NUTRITION_POLICY.everydayActivityFactor,
  );
  const totalDailyCalories = baseDailyCalories + averageDailyCalories;
  const requestedCalories = Math.round(
    totalDailyCalories * (1 - input.deficit / 100),
  );
  const calories = Math.max(
    NUTRITION_POLICY.minimumCalories,
    requestedCalories,
  );
  const dailyDeficit = totalDailyCalories - calories;
  const effectivePercentage = totalDailyCalories
    ? (dailyDeficit / totalDailyCalories) * 100
    : 0;
  const proteinGoal = Math.round(
    weightKg *
      (user.fitnessGoal === 'gain_muscle'
        ? NUTRITION_POLICY.proteinGramsPerKg.gainMuscle
        : NUTRITION_POLICY.proteinGramsPerKg.default),
  );
  const fatGoal = Math.round(weightKg * NUTRITION_POLICY.fatGramsPerKg);
  const requiredMacroCalories = proteinGoal * 4 + fatGoal * 9;
  const macroRatio = Math.min(1, calories / requiredMacroCalories);
  const protein = Math.floor(proteinGoal * macroRatio);
  const fat = Math.floor(fatGoal * macroRatio);
  const carbs = Math.max(0, Math.floor((calories - protein * 4 - fat * 9) / 4));
  const targets: NutritionTargets = { calories, protein, carbs, fat };

  return {
    generatedFor: user.name,
    weightKg,
    goal: user.fitnessGoal!,
    activityLevel: user.activityLevel!,
    exercisePreference: {
      type: exerciseType,
      intensity: exerciseIntensity,
      minutes: exerciseMinutes,
      days: exerciseDays,
    },
    basalCalories,
    basalInputs: {
      weightKg,
      heightCm,
      age,
      sex: input.sex,
      sexAdjustment,
    },
    baseDailyCalories,
    exerciseExpenditure: {
      met,
      sessionCalories,
      weeklyCalories,
      averageDailyCalories,
    },
    totalDailyCalories,
    selectedTarget: {
      requestedPercentage: input.deficit,
      requestedCalories,
      calories,
      dailyDeficit,
      effectivePercentage: Number(effectivePercentage.toFixed(1)),
      minimumApplied: calories > requestedCalories,
    },
    targetMacros: targets,
    waterLiters: Number(
      (weightKg * NUTRITION_POLICY.waterLitersPerKg).toFixed(1),
    ),
    options: {
      deficits: Array.from(
        {
          length:
            (NUTRITION_POLICY.deficit.max - NUTRITION_POLICY.deficit.min) /
              NUTRITION_POLICY.deficit.step +
            1,
        },
        (_, index) =>
          NUTRITION_POLICY.deficit.min + index * NUTRITION_POLICY.deficit.step,
      ),
      exerciseTypes: NUTRITION_OPTIONS.exerciseTypes,
      exerciseIntensities: NUTRITION_OPTIONS.exerciseIntensities,
      exerciseMinutes: NUTRITION_POLICY.exerciseMinutes,
      exerciseDays: NUTRITION_POLICY.exerciseDays,
      sexes: NUTRITION_OPTIONS.sexes,
      mealFormats: NUTRITION_OPTIONS.mealFormats,
    },
    explanations: {
      basal: `Mifflin–St Jeor · 10 × ${weightKg} + 6,25 × ${heightCm} − 5 × ${age} ${sexAdjustment >= 0 ? '+' : '−'} ${Math.abs(sexAdjustment)} = ${basalCalories} kcal/día (redondeado).`,
      baseDaily: `${basalCalories} kcal basales × ${NUTRITION_POLICY.everydayActivityFactor} = ${baseDailyCalories} kcal/día, redondeado.`,
      exercise:
        exerciseType === 'none'
          ? `${baseDailyCalories} kcal de gasto base. No hay ejercicio planificado.`
          : `${baseDailyCalories} kcal de gasto base + ${averageDailyCalories} kcal de ejercicio al día = ${totalDailyCalories} kcal/día. Ejercicio neto: (${met} MET − 1) × ${weightKg} kg × (${exerciseMinutes}/60) h ≈ ${sessionCalories} kcal por sesión. ${sessionCalories} × ${exerciseDays} / 7 ≈ ${averageDailyCalories} kcal/día.`,
      target: `${totalDailyCalories} × (1 − ${input.deficit}/100), redondeado = ${requestedCalories} kcal/día.${calories > requestedCalories ? ` El mínimo configurado sube la meta a ${calories} kcal.` : ''} Déficit efectivo: ${effectivePercentage.toFixed(1)}%.`,
    },
    guidance: [
      'Prioriza alimentos frescos y una fuente de proteína en cada comida.',
      'Ajusta las porciones según hambre, energía y evolución semanal.',
      'Este cálculo es orientativo y puede ser revisado por un nutricionista.',
    ],
  };
}
