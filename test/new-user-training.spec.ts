import assert from 'node:assert/strict';
import test from 'node:test';
import { ExerciseCatalogService } from '../src/wellness/exercise-catalog.service';
import { FIT1_ROUTINE } from '../src/wellness/fit1-routine.seed';
import {
  DEFAULT_TRAINING_SETTINGS,
  createDefaultTrainingProfile,
} from '../src/wellness/training-defaults';
import { TRAINING_PRESENTATION } from '../src/wellness/training-presentation.config';

test('a new member receives the complete block routine defaults', () => {
  const profile = createDefaultTrainingProfile();

  assert.deepEqual(profile, {
    exerciseType: 'mixed',
    exerciseIntensity: 'moderate',
    exerciseMinutes: 60,
    exerciseDays: 6,
    cardioMachine: 'treadmill',
    trainingPreferences: {
      cardioMode: 'standard',
      cardioIntensity: 'moderate',
      cardioHitLevel: 1,
      cardioHitDuration: 15,
    },
  });
});

test('the default settings build six days with warmup, strength blocks and final cardio', () => {
  const catalog = new ExerciseCatalogService();
  const profile = createDefaultTrainingProfile();
  const sessions = catalog.buildRoutinePlan(
    FIT1_ROUTINE,
    DEFAULT_TRAINING_SETTINGS.daysPerWeek,
    DEFAULT_TRAINING_SETTINGS.intensity,
    DEFAULT_TRAINING_SETTINGS.sessionMinutes,
    70,
    DEFAULT_TRAINING_SETTINGS.cardioMachine,
    profile.trainingPreferences,
  );

  assert.equal(sessions.length, 6);
  for (const session of sessions) {
    assert.ok(session.warmup, `El día ${session.day} debe tener calentamiento`);
    assert.ok(
      session.blocks.length > 0,
      `El día ${session.day} debe tener bloques`,
    );
    assert.ok(session.cardio, `El día ${session.day} debe tener cardio final`);
    assert.ok(
      session.exercises.length > 0,
      `El día ${session.day} debe tener ejercicios`,
    );
  }
});

test('cardio HIIT exposes five branded effort levels and a complete minute guide', () => {
  const levels = TRAINING_PRESENTATION.cardio.hitLevels;
  assert.deepEqual(
    levels.map(({ value }) => value),
    [1, 2, 3, 4, 5],
  );
  assert.deepEqual(
    levels.map(({ face }) => face),
    ['🙂', '😊', '😐', '😣', '🥵'],
  );
  assert.equal(
    TRAINING_PRESENTATION.cardio.modes[1].label,
    'Cardio HIIT · caminadora',
  );
  assert.doesNotMatch(
    TRAINING_PRESENTATION.cardio.descriptions.hiit,
    /Smart Fit/i,
  );

  const guide = new ExerciseCatalogService().cardioGuide(
    'treadmill',
    25,
    'hiit',
    'moderate',
    5,
    25,
  );
  assert.equal(guide.length, 25);
  assert.equal(guide.at(-1)?.minute, 25);
});
