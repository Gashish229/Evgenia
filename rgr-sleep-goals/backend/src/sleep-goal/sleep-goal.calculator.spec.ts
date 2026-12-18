import { calculateSleepDebtSummary } from './sleep-goal.calculator';
import type { SleepGoalEntity } from './sleep-goal.types';
import type { SleepSessionEntity } from '../sleep/sleep.types';

describe('calculateSleepDebtSummary (unit-тесты бизнес-логики бэкенда)', () => {
  const goal: SleepGoalEntity = {
    targetHours: 8,
    bedtimeTarget: '23:00',
    waketimeTarget: '07:00',
    minQualityGoal: 4,
    updatedAt: '2026-12-05T10:00:00.000Z',
  };

  it('возвращает optimal и 0 ч долга при пустом списке записей', () => {
    const summary = calculateSleepDebtSummary(goal, []);
    expect(summary.analyzedNights).toBe(0);
    expect(summary.sleepDebtHours).toBe(0);
    expect(summary.recoveryStatus).toBe('optimal');
  });

  it('возвращает optimal, когда пользователь спит в норме', () => {
    const sessions: SleepSessionEntity[] = [
      { id: '1', date: '2026-12-01', bedTime: '23:00', wakeTime: '07:00', durationHours: 8, quality: 5, note: '' },
      { id: '2', date: '2026-12-02', bedTime: '22:45', wakeTime: '07:15', durationHours: 8.5, quality: 4, note: '' },
    ];
    const summary = calculateSleepDebtSummary(goal, sessions);
    expect(summary.sleepDebtHours).toBe(0);
    expect(summary.goalCompletionPercent).toBe(100);
    expect(summary.qualityMetNights).toBe(2);
    expect(summary.recoveryStatus).toBe('optimal');
  });

  it('возвращает mild_debt при умеренном недосыпе (от 1.5 до 5 ч)', () => {
    const sessions: SleepSessionEntity[] = [
      { id: '1', date: '2026-12-01', bedTime: '00:00', wakeTime: '07:00', durationHours: 7, quality: 3, note: '' },
      { id: '2', date: '2026-12-02', bedTime: '00:00', wakeTime: '07:00', durationHours: 7, quality: 4, note: '' },
    ];
    const summary = calculateSleepDebtSummary(goal, sessions);
    expect(summary.sleepDebtHours).toBe(2);
    expect(summary.recoveryStatus).toBe('mild_debt');
    expect(summary.recommendation).toContain('23:00');
  });

  it('возвращает critical_debt при накопленном долге >= 5 ч', () => {
    const sessions: SleepSessionEntity[] = [
      { id: '1', date: '2026-12-01', bedTime: '01:00', wakeTime: '07:00', durationHours: 6, quality: 2, note: '' },
      { id: '2', date: '2026-12-02', bedTime: '01:00', wakeTime: '07:00', durationHours: 6, quality: 2, note: '' },
      { id: '3', date: '2026-12-03', bedTime: '01:00', wakeTime: '07:00', durationHours: 6, quality: 3, note: '' },
    ];
    const summary = calculateSleepDebtSummary(goal, sessions);
    expect(summary.sleepDebtHours).toBe(6);
    expect(summary.recoveryStatus).toBe('critical_debt');
  });
});
