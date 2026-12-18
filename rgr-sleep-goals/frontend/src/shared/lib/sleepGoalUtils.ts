import type { SleepQuality } from '@/types/sleep';
import { isSleepQuality } from '@/types/sleepGuards';
import type { UpdateSleepGoalPayload } from '@/types/sleepGoal';

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function formatSleepDebt(debtHours: number): string {
  if (debtHours <= 0) return 'Долга сна нет (0 ч)';
  return `−${debtHours.toFixed(1)} ч недосыпа`;
}

export interface GoalFormValidationResult {
  payload: UpdateSleepGoalPayload | null;
  error: string | null;
}

export function validateSleepGoalForm(input: {
  targetHoursRaw: string;
  bedtimeTarget: string;
  waketimeTarget: string;
  minQualityRaw: string;
}): GoalFormValidationResult {
  const targetHours = Number(input.targetHoursRaw.trim());
  if (!Number.isFinite(targetHours) || targetHours < 4 || targetHours > 12) {
    return {
      payload: null,
      error: 'Целевая длительность сна должна быть от 4 до 12 часов.',
    };
  }

  if (!TIME_RE.test(input.bedtimeTarget)) {
    return {
      payload: null,
      error: 'Укажите корректное время отхода ко сну (ЧЧ:ММ).',
    };
  }

  if (!TIME_RE.test(input.waketimeTarget)) {
    return {
      payload: null,
      error: 'Укажите корректное время подъёма (ЧЧ:ММ).',
    };
  }

  const qualityNum = Number(input.minQualityRaw);
  if (!isSleepQuality(qualityNum)) {
    return {
      payload: null,
      error: 'Минимальная цель качества должна быть от 1 до 5.',
    };
  }

  const minQualityGoal: SleepQuality = qualityNum;
  return {
    payload: {
      targetHours: Number(targetHours.toFixed(1)),
      bedtimeTarget: input.bedtimeTarget,
      waketimeTarget: input.waketimeTarget,
      minQualityGoal,
    },
    error: null,
  };
}
