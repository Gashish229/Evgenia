import type { SleepSessionEntity } from '../sleep/sleep.types';
import type {
  RecoveryStatus,
  SleepDebtSummary,
  SleepGoalEntity,
} from './sleep-goal.types';

/**
 * Чистая бизнес-логика расчёта недельного долга сна и статуса восстановления.
 * Берёт до 7 последних ночей и сравнивает фактический сон с персональной целью.
 */
export function calculateSleepDebtSummary(
  goal: SleepGoalEntity,
  sessions: readonly SleepSessionEntity[]
): SleepDebtSummary {
  const recent = sessions.slice(0, 7);
  const analyzedNights = recent.length;

  if (analyzedNights === 0) {
    return {
      goal,
      analyzedNights: 0,
      totalSleepHours: 0,
      expectedSleepHours: 0,
      sleepDebtHours: 0,
      goalCompletionPercent: 100,
      qualityMetNights: 0,
      recoveryStatus: 'optimal',
      recommendation:
        'Добавьте записи сна за последние дни, чтобы рассчитать персональный долг сна.',
    };
  }

  const totalSleepHours = Number(
    recent.reduce((sum, item) => sum + item.durationHours, 0).toFixed(1)
  );
  const expectedSleepHours = Number((analyzedNights * goal.targetHours).toFixed(1));
  const rawDebt = expectedSleepHours - totalSleepHours;
  const sleepDebtHours = Number(Math.max(0, rawDebt).toFixed(1));
  const goalCompletionPercent = Math.min(
    100,
    Math.round((totalSleepHours / expectedSleepHours) * 100)
  );
  const qualityMetNights = recent.filter(
    (item) => item.quality >= goal.minQualityGoal
  ).length;

  let recoveryStatus: RecoveryStatus = 'optimal';
  let recommendation =
    'Отличный ритм! Вы соблюдаете персональную норму сна — поддерживайте текущий график.';

  if (sleepDebtHours >= 5) {
    recoveryStatus = 'critical_debt';
    recommendation = `Накоплен заметный долг сна (${sleepDebtHours} ч). Попробуйте ложиться на 45–60 минут раньше цели (${goal.bedtimeTarget}) ближайшие 3 дня.`;
  } else if (sleepDebtHours >= 1.5) {
    recoveryStatus = 'mild_debt';
    recommendation = `Есть небольшой недосып (${sleepDebtHours} ч). Рекомендуется лечь сегодня к ${goal.bedtimeTarget}, чтобы восстановить баланс.`;
  }

  return {
    goal,
    analyzedNights,
    totalSleepHours,
    expectedSleepHours,
    sleepDebtHours,
    goalCompletionPercent,
    qualityMetNights,
    recoveryStatus,
    recommendation,
  };
}
