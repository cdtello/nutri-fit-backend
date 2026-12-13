import type {
  AchievementSessionSummary,
  AchievementSummary,
  AchievementWorkout,
} from './achievement.types';

type DayRecord = {
  workoutDate: string;
  trained: boolean;
  eligible: AchievementSessionSummary | null;
};

export function calculateAchievementSummary({
  sessions,
  asOfDate,
  generatedAt,
  scheduledDaysPerWeek,
  minimumCompletionPercentage,
}: {
  sessions: AchievementWorkout[];
  asOfDate: string;
  generatedAt: string;
  scheduledDaysPerWeek: number;
  minimumCompletionPercentage: number;
}): AchievementSummary {
  const normalizedDays = Math.min(7, Math.max(1, scheduledDaysPerWeek));
  const allowedRestDays = Math.max(0, Math.ceil(7 / normalizedDays) - 1);
  const maximumGapDays = allowedRestDays + 1;
  const byDate = new Map<string, DayRecord>();

  sessions
    .filter((session) => session.workoutDate <= asOfDate)
    .forEach((session) => {
      const totalBlocks = session.blocks.length;
      const doneBlocks = session.blocks.filter(
        (block) => block.status === 'done',
      ).length;
      const progressPercentage = totalBlocks
        ? Math.round((doneBlocks / totalBlocks) * 100)
        : 0;
      const existing = byDate.get(session.workoutDate) ?? {
        workoutDate: session.workoutDate,
        trained: false,
        eligible: null,
      };
      existing.trained = existing.trained || doneBlocks > 0;
      if (
        session.status === 'completed' &&
        progressPercentage >= minimumCompletionPercentage &&
        (!existing.eligible ||
          progressPercentage > existing.eligible.progressPercentage)
      ) {
        existing.eligible = {
          id: session.id,
          workoutDate: session.workoutDate,
          planDay: session.planDay,
          progressPercentage,
        };
      }
      byDate.set(session.workoutDate, existing);
    });

  const days = [...byDate.values()].sort((a, b) =>
    a.workoutDate.localeCompare(b.workoutDate),
  );
  const eligibleDays = days.filter(
    (day): day is DayRecord & { eligible: AchievementSessionSummary } =>
      day.eligible !== null,
  );
  let chain = 0;
  let bestStreak = 0;
  let previousDate: string | null = null;
  for (const day of eligibleDays) {
    chain =
      previousDate &&
      daysBetween(previousDate, day.workoutDate) <= maximumGapDays
        ? chain + 1
        : 1;
    bestStreak = Math.max(bestStreak, chain);
    previousDate = day.workoutDate;
  }

  const lastEligibleSession = eligibleDays.at(-1)?.eligible ?? null;
  const currentStreak =
    lastEligibleSession &&
    daysBetween(lastEligibleSession.workoutDate, asOfDate) <= maximumGapDays
      ? chain
      : 0;

  return {
    asOfDate,
    generatedAt,
    daysTrained: days.filter((day) => day.trained).length,
    currentStreak,
    bestStreak,
    lastEligibleSession,
    policy: {
      minimumCompletionPercentage,
      scheduledDaysPerWeek: normalizedDays,
      allowedRestDays,
    },
  };
}

function daysBetween(from: string, to: string) {
  return Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
      86_400_000,
  );
}
