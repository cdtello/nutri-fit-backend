import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateAchievementSummary } from '../src/wellness/achievements/achievement-policy';
import type { AchievementWorkout } from '../src/wellness/achievements/achievement.types';

const generatedAt = '2026-12-13T12:00:00.000Z';

test('planned rest days preserve the streak and partial sessions do not inflate it', () => {
  const sessions: AchievementWorkout[] = [
    workout(1, '2026-12-01', 'completed', 4, 4),
    workout(2, '2026-12-03', 'completed', 3, 4),
    workout(3, '2026-12-05', 'completed', 1, 4),
  ];

  const result = calculateAchievementSummary({
    sessions,
    asOfDate: '2026-12-05',
    generatedAt,
    scheduledDaysPerWeek: 4,
    minimumCompletionPercentage: 50,
  });

  assert.equal(result.daysTrained, 3);
  assert.equal(result.currentStreak, 2);
  assert.equal(result.bestStreak, 2);
  assert.equal(result.policy.allowedRestDays, 1);
  assert.equal(result.lastEligibleSession?.id, 2);
  assert.equal(result.lastEligibleSession?.progressPercentage, 75);
});

test('a completed session below the policy threshold breaks the next chain', () => {
  const sessions: AchievementWorkout[] = [
    workout(1, '2026-12-01', 'completed', 4, 4),
    workout(2, '2026-12-04', 'completed', 1, 4),
    workout(3, '2026-12-07', 'completed', 2, 4),
  ];

  const result = calculateAchievementSummary({
    sessions,
    asOfDate: '2026-12-07',
    generatedAt,
    scheduledDaysPerWeek: 3,
    minimumCompletionPercentage: 50,
  });

  assert.equal(result.daysTrained, 3);
  assert.equal(result.currentStreak, 1);
  assert.equal(result.bestStreak, 1);
  assert.equal(result.lastEligibleSession?.id, 3);
});

test('days trained counts one calendar day once and current streak expires after its rest window', () => {
  const sessions: AchievementWorkout[] = [
    workout(1, '2026-12-01', 'completed', 2, 4, 1),
    workout(2, '2026-12-01', 'completed', 4, 4, 2),
    workout(3, '2026-12-02', 'in_progress', 1, 4),
  ];

  const result = calculateAchievementSummary({
    sessions,
    asOfDate: '2026-12-10',
    generatedAt,
    scheduledDaysPerWeek: 6,
    minimumCompletionPercentage: 50,
  });

  assert.equal(result.daysTrained, 2);
  assert.equal(result.currentStreak, 0);
  assert.equal(result.bestStreak, 1);
  assert.equal(result.lastEligibleSession?.id, 2);
});

function workout(
  id: number,
  workoutDate: string,
  status: AchievementWorkout['status'],
  doneBlocks: number,
  totalBlocks: number,
  planDay = 1,
): AchievementWorkout {
  return {
    id,
    workoutDate,
    planDay,
    status,
    blocks: Array.from({ length: totalBlocks }, (_, index) => ({
      status: index < doneBlocks ? 'done' : 'canceled',
    })),
  };
}
