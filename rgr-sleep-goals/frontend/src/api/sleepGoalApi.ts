import { httpClient } from '@shared/api/httpClient';
import {
  parseSleepDebtSummary,
  type SleepDebtSummary,
  type UpdateSleepGoalPayload,
} from '@/types/sleepGoal';

export async function fetchSleepGoalSummary(): Promise<SleepDebtSummary> {
  const response = await httpClient.get<unknown>('/sleep-goal/summary');
  return parseSleepDebtSummary(response.data);
}

export async function updateSleepGoal(
  payload: UpdateSleepGoalPayload
): Promise<SleepDebtSummary> {
  const response = await httpClient.put<unknown>('/sleep-goal', payload);
  return parseSleepDebtSummary(response.data);
}
