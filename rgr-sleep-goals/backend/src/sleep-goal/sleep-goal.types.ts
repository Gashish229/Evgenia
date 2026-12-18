import type { SleepQuality } from '../sleep/sleep.types';

export type RecoveryStatus = 'optimal' | 'mild_debt' | 'critical_debt';

export interface SleepGoalEntity {
  targetHours: number;
  bedtimeTarget: string;
  waketimeTarget: string;
  minQualityGoal: SleepQuality;
  updatedAt: string;
}

export interface UpdateSleepGoalDto {
  targetHours: number;
  bedtimeTarget: string;
  waketimeTarget: string;
  minQualityGoal: SleepQuality;
}

export interface SleepDebtSummary {
  goal: SleepGoalEntity;
  analyzedNights: number;
  totalSleepHours: number;
  expectedSleepHours: number;
  sleepDebtHours: number;
  goalCompletionPercent: number;
  qualityMetNights: number;
  recoveryStatus: RecoveryStatus;
  recommendation: string;
}
