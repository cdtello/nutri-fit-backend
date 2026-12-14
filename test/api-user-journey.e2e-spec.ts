import { strict as assert } from 'node:assert';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

let app: INestApplication;
let baseUrl: string;
let cookie: string;
let temporaryDirectory: string;

before(async () => {
  temporaryDirectory = await mkdtemp(join(tmpdir(), 'nutrifit-e2e-'));
  process.env.NODE_ENV = 'test';
  process.env.DB_TYPE = 'sqlite';
  process.env.DB_DATABASE = join(temporaryDirectory, 'journey.sqlite');
  process.env.DB_SYNCHRONIZE = 'true';
  process.env.SESSION_SECRET = 'isolated-e2e-session-secret';
  process.env.ADMIN_EMAIL = 'e2e-admin@nutrifit.local';
  process.env.ADMIN_PASSWORD = 'E2e-Admin-2026!';

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { AppModule } =
    require('../src/app.module') as typeof import('../src/app.module');
  app = await NestFactory.create(AppModule, { logger: false });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  await app.listen(0, '127.0.0.1');
  baseUrl = await app.getUrl();
});

after(async () => {
  await app?.close();
  if (temporaryDirectory) {
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
});

test('new user completes profile and receives block training plus nutrition', async () => {
  const registerResponse = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Usuario Flujo Completo',
      email: 'journey@nutrifit.local',
      password: 'Journey-2026',
    }),
  });
  assert.equal(registerResponse.status, 201);
  const registeredUser = (await registerResponse.json()) as Record<
    string,
    unknown
  >;
  assert.equal(registeredUser.exerciseType, 'mixed');
  assert.equal(registeredUser.exerciseDays, 6);
  cookie = registerResponse.headers.get('set-cookie')?.split(';')[0] ?? '';
  assert.match(cookie, /^nutrifit_session=/);

  const options = await api('/auth/profile-options');
  assert.ok(Array.isArray(options.fitnessGoals));
  assert.ok(Array.isArray(options.activityLevels));

  const profile = await api('/auth/me', {
    method: 'PUT',
    body: JSON.stringify({
      fitnessGoal: 'gain_muscle',
      activityLevel: 'moderate',
      age: 32,
      heightCm: 176,
      weightKg: 78,
    }),
  });
  assert.equal(profile.exerciseType, 'mixed');
  assert.equal(profile.exerciseDays, 6);

  const training = await api('/wellness/training');
  assert.equal(training.sessions.length, 6);
  for (const session of training.sessions) {
    assert.ok(session.warmup, `día ${session.day} sin calentamiento`);
    assert.ok(session.blocks.length > 0, `día ${session.day} sin bloques`);
    assert.ok(session.cardio, `día ${session.day} sin cardio final`);
    assert.ok(
      session.blocks.every((block: { exerciseKeys?: string[] }) =>
        Boolean(block.exerciseKeys?.length),
      ),
      `día ${session.day} contiene un bloque sin ejercicios`,
    );
  }

  const firstSession = training.sessions[0];
  const blockKeys = [
    'warmup',
    ...firstSession.blocks.map(
      (block: { index: number }) => `strength:${block.index}`,
    ),
    'cardio',
  ];
  const workout = await api('/wellness/workout-sessions', {
    method: 'POST',
    body: JSON.stringify({ day: 1, date: '2026-12-13', blockKeys }),
  });
  assert.equal(workout.totalBlocks, blockKeys.length);
  assert.equal(workout.progressPercentage, 0);

  const completedBlock = await api(
    `/wellness/workout-sessions/${workout.id}/blocks/warmup`,
    { method: 'PUT', body: JSON.stringify({ status: 'done' }) },
  );
  assert.equal(completedBlock.doneBlocks, 1);

  const resetWorkout = await api(
    `/wellness/workout-sessions/${workout.id}/reset`,
    { method: 'POST' },
  );
  assert.equal(resetWorkout.doneBlocks, 0);
  assert.ok(
    resetWorkout.blocks.every(
      (block: { status: string }) => block.status === 'pending',
    ),
  );

  const nutrition = await api('/wellness/nutrition?sex=male&deficit=15');
  assert.ok(nutrition.selectedTarget.calories > 0);
  assert.ok(nutrition.targetMacros.protein > 0);
  assert.deepEqual(
    nutrition.options.mealFormats.map(
      (format: { value: string }) => format.value,
    ),
    ['three', 'six'],
  );

  const meals = await api('/wellness/meals/generate', {
    method: 'POST',
    body: JSON.stringify({ format: 'three', sex: 'male', deficit: 15 }),
  });
  assert.equal(meals.meals.length, 3);
  assert.ok(meals.totals.calories > 0);
});

async function api(path: string, init: RequestInit = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Cookie: cookie,
      ...init.headers,
    },
  });
  const body = (await response.json()) as Record<string, any>;
  assert.ok(
    response.ok,
    `${init.method ?? 'GET'} ${path} returned ${response.status}: ${JSON.stringify(body)}`,
  );
  return body;
}
