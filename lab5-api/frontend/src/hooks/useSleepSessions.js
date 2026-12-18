import { useCallback, useEffect, useState } from 'react';
import {
  createSleepSession,
  deleteSleepSession,
  fetchSleepSessions,
} from '@api/sleepApi';
import { calculateDurationHours } from '@shared/lib/sleepUtils';

/**
 * Собственный хук useSleepSessions:
 * инкапсулирует состояние загрузки, ошибок, данных и функцию reload.
 */
export function useSleepSessions(apiMode = 'normal') {
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchSleepSessions({ mode: apiMode });
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки данных сна.');
    } finally {
      setIsLoading(false);
    }
  }, [apiMode]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const addSession = async ({ date, bedTime, wakeTime, quality, note }) => {
    const durationHours = calculateDurationHours(bedTime, wakeTime);
    const created = await createSleepSession({
      date,
      bedTime,
      wakeTime,
      durationHours,
      quality: Number(quality),
      note: note.trim(),
    });
    setSessions((prev) => [created, ...prev]);
  };

  const removeSession = async (id) => {
    await deleteSleepSession(id);
    setSessions((prev) => prev.filter((item) => item.id !== id));
  };

  return {
    sessions,
    isLoading,
    error,
    reload: loadSessions,
    addSession,
    removeSession,
  };
}
