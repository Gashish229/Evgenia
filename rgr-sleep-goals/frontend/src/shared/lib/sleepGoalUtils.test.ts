import { formatSleepDebt, validateSleepGoalForm } from '@shared/lib/sleepGoalUtils';

describe('sleepGoalUtils (unit-тесты фронтенда для функционала РГР)', () => {
  it('formatSleepDebt корректно форматирует отсутствие долга и недосып', () => {
    expect(formatSleepDebt(0)).toBe('Долга сна нет (0 ч)');
    expect(formatSleepDebt(2.5)).toBe('−2.5 ч недосыпа');
  });

  it('validateSleepGoalForm принимает корректные данные формы', () => {
    const result = validateSleepGoalForm({
      targetHoursRaw: '8.5',
      bedtimeTarget: '22:45',
      waketimeTarget: '07:15',
      minQualityRaw: '4',
    });
    expect(result.error).toBeNull();
    expect(result.payload).toEqual({
      targetHours: 8.5,
      bedtimeTarget: '22:45',
      waketimeTarget: '07:15',
      minQualityGoal: 4,
    });
  });

  it('validateSleepGoalForm отклоняет некорректную длительность, время и качество', () => {
    expect(
      validateSleepGoalForm({
        targetHoursRaw: '15',
        bedtimeTarget: '23:00',
        waketimeTarget: '07:00',
        minQualityRaw: '4',
      }).payload
    ).toBeNull();

    expect(
      validateSleepGoalForm({
        targetHoursRaw: '8',
        bedtimeTarget: '99:00',
        waketimeTarget: '07:00',
        minQualityRaw: '4',
      }).payload
    ).toBeNull();

    expect(
      validateSleepGoalForm({
        targetHoursRaw: '8',
        bedtimeTarget: '23:00',
        waketimeTarget: '07:00',
        minQualityRaw: '9',
      }).payload
    ).toBeNull();
  });
});
