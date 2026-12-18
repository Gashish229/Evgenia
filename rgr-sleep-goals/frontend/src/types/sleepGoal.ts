import type { BadgeTone, SleepQuality } from '@/types/sleep';
import { isSleepQuality } from '@/types/sleepGuards';

export type RecoveryStatus = 'optimal' | 'mild_debt' | 'critical_debt';

export interface SleepGoal {
  targetHours: number;
  bedtimeTarget: string;
  waketimeTarget: string;
  minQualityGoal: SleepQuality;
  updatedAt: string;
}

export interface UpdateSleepGoalPayload {
  targetHours: number;
  bedtimeTarget: string;
  waketimeTarget: string;
  minQualityGoal: SleepQuality;
}

export interface SleepDebtSummary {
  goal: SleepGoal;
  analyzedNights: number;
  totalSleepHours: number;
  expectedSleepHours: number;
  sleepDebtHours: number;
  goalCompletionPercent: number;
  qualityMetNights: number;
  recoveryStatus: RecoveryStatus;
  recommendation: string;
}

export const RECOVERY_STATUS_META: Record<
  RecoveryStatus,
  { label: string; tone: BadgeTone }
> = {
  optimal: { label: 'Оптимальное восстановление', tone: 'success' },
  mild_debt: { label: 'Лёгкий недосып', tone: 'warning' },
  critical_debt: { label: 'Критический долг сна', tone: 'danger' },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRecoveryStatus(value: unknown): value is RecoveryStatus {
  return value === 'optimal' || value === 'mild_debt' || value === 'critical_debt';
}

export function isSleepGoal(value: unknown): value is SleepGoal {
  if (!isRecord(value)) return false;
  return (
    typeof value.targetHours === 'number' &&
    Number.isFinite(value.targetHours) &&
    typeof value.bedtimeTarget === 'string' &&
    typeof value.waketimeTarget === 'string' &&
    isSleepQuality(value.minQualityGoal) &&
    typeof value.updatedAt === 'string'
  );
}

export function isSleepDebtSummary(value: unknown): value is SleepDebtSummary {
  if (!isRecord(value)) return false;
  return (
    isSleepGoal(value.goal) &&
    typeof value.analyzedNights === 'number' &&
    typeof value.totalSleepHours === 'number' &&
    typeof value.expectedSleepHours === 'number' &&
    typeof value.sleepDebtHours === 'number' &&
    typeof value.goalCompletionPercent === 'number' &&
    typeof value.qualityMetNights === 'number' &&
    isRecoveryStatus(value.recoveryStatus) &&
    typeof value.recommendation === 'string'
  );
}

export function parseSleepDebtSummary(raw: unknown): SleepDebtSummary {
  if (!isSleepDebtSummary(raw)) {
    throw new Error('Сервер вернул некорректный формат сводки цели и долга сна.');
  }
  return raw;
}
