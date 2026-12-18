import { httpClient } from '@shared/api/httpClient';

export async function fetchSleepSessions({ mode = 'normal' } = {}) {
  const params = {};
  if (mode === 'empty') params.empty = 'true';
  if (mode === 'error') params.fail = 'true';

  const { data } = await httpClient.get('/sleep', { params });
  return data;
}

export async function createSleepSession(payload) {
  const { data } = await httpClient.post('/sleep', payload);
  return data;
}

export async function deleteSleepSession(id) {
  const { data } = await httpClient.delete(`/sleep/${id}`);
  return data;
}
