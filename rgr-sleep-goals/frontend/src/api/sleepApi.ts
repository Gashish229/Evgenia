import { httpClient } from '@shared/api/httpClient';
import type { ApiMode, CreateSleepSessionDto, SleepSession } from '@/types/sleep';
import { parseSleepSession, parseSleepSessions } from '@/types/sleepGuards';

export async function fetchSleepSessions(mode: ApiMode = 'normal'): Promise<SleepSession[]> {
  const params: Record<string, string> = {};
  if (mode === 'empty') params.empty = 'true';
  if (mode === 'error') params.simulateError = 'true';

  const response = await httpClient.get<unknown>('/sleep', { params });
  return parseSleepSessions(response.data);
}

export async function fetchSleepSessionById(id: string): Promise<SleepSession> {
  const response = await httpClient.get<unknown>(`/sleep/${id}`);
  return parseSleepSession(response.data);
}

export async function createSleepSession(
  payload: CreateSleepSessionDto
): Promise<SleepSession> {
  const response = await httpClient.post<unknown>('/sleep', payload);
  return parseSleepSession(response.data);
}

export async function replaceSleepSession(
  id: string,
  payload: CreateSleepSessionDto
): Promise<SleepSession> {
  const response = await httpClient.put<unknown>(`/sleep/${id}`, payload);
  return parseSleepSession(response.data);
}

export async function patchSleepSession(
  id: string,
  payload: Partial<CreateSleepSessionDto>
): Promise<SleepSession> {
  const response = await httpClient.patch<unknown>(`/sleep/${id}`, payload);
  return parseSleepSession(response.data);
}

export async function deleteSleepSession(id: string): Promise<{ deletedId: string }> {
  await httpClient.delete<unknown>(`/sleep/${id}`);
  return { deletedId: id };
}

/**
 * Учебный запрос для демонстрации HTTP 400 Bad Request на защите ЛР 9.
 */
export async function triggerValidationError400(): Promise<unknown> {
  const response = await httpClient.post<unknown>('/sleep', {
    date: 'неверная-дата',
    bedTime: '25:99',
    wakeTime: '07:00',
    durationHours: -2,
    quality: 9,
    note: 'Тест 400',
  });
  return response.data;
}
