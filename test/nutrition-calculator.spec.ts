import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { User } from '../src/users/entities/user.entity';
import { calculateNutritionPlan } from '../src/wellness/nutrition/nutrition-calculator';

const profile = {
  name: 'Usuario de prueba',
  weightKg: 80,
  heightCm: 180,
  age: 30,
  fitnessGoal: 'gain_muscle',
  activityLevel: 'moderate',
  exerciseType: 'mixed',
  exerciseIntensity: 'moderate',
  exerciseMinutes: 60,
  exerciseDays: 4,
} as User;

describe('calculateNutritionPlan', () => {
  it('calcula gasto, déficit y macros únicamente a partir del contrato', () => {
    const plan = calculateNutritionPlan(profile, {
      sex: 'male',
      deficit: 15,
    });

    assert.equal(plan.basalCalories, 1780);
    assert.equal(plan.baseDailyCalories, 2136);
    assert.equal(plan.exerciseExpenditure.sessionCalories, 320);
    assert.equal(plan.exerciseExpenditure.weeklyCalories, 1280);
    assert.equal(plan.exerciseExpenditure.averageDailyCalories, 183);
    assert.equal(plan.totalDailyCalories, 2319);
    assert.equal(plan.selectedTarget.calories, 1971);
    assert.equal(plan.selectedTarget.dailyDeficit, 348);
    assert.deepEqual(plan.targetMacros, {
      calories: 1971,
      protein: 160,
      carbs: 188,
      fat: 64,
    });
  });

  it('aplica el mínimo configurado y reporta el déficit efectivo', () => {
    const plan = calculateNutritionPlan(
      { ...profile, weightKg: 45, heightCm: 150, age: 70 } as User,
      { sex: 'female', deficit: 25, exerciseType: 'none' },
    );

    assert.equal(plan.selectedTarget.calories, 1200);
    assert.equal(plan.selectedTarget.minimumApplied, true);
    assert.equal(plan.exerciseExpenditure.averageDailyCalories, 0);
  });

  it('usa las preferencias de vista sin modificar el perfil', () => {
    const plan = calculateNutritionPlan(profile, {
      sex: 'female',
      deficit: 10,
      exerciseType: 'cardio',
      exerciseIntensity: 'intense',
      exerciseMinutes: 30,
      exerciseDays: 2,
    });

    assert.deepEqual(plan.exercisePreference, {
      type: 'cardio',
      intensity: 'intense',
      minutes: 30,
      days: 2,
    });
    assert.equal(profile.exerciseType, 'mixed');
  });
});
