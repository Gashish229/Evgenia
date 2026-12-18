import { httpClient } from '@shared/api/httpClient';
import type { ApiMode, CreateSleepSessionDto, SleepSession } from '@/types/sleep';
import { parseSleepSession, parseSleepSessions } from '@/types/sleepGuards';

export async function fetchSleepSessions(mode: ApiMode = 'normal'): Promise<SleepSession[]> {
  const params: Record<string, string> = {};
  if (mode === 'empty') params.empty = 'true';
  if (mode === 'error') params.fail = 'true';

  const response = await httpClient.get<unknown>('/sleep', { params });
  return parseSleepSessions(response.data);
}

export async function createSleepSession(
  payload: CreateSleepSessionDto
): Promise<SleepSession> {
  const response = await httpClient.post<unknown>('/sleep', payload);
  return parseSleepSession(response.data);
}

export async function deleteSleepSession(id: string): Promise<{ deletedId: string }> {
  await httpClient.delete<unknown>(`/sleep/${id}`);
  return { deletedId: id };
}
