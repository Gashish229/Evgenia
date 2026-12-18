import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSleepSession,
  deleteSleepSession,
  fetchSleepSessions,
} from '@api/sleepApi';
import { calculateDurationHours } from '@shared/lib/sleepUtils';

export const SLEEP_SESSIONS_QUERY_KEY = ['sleep-sessions'];

export function useSleepSessionsQuery(apiMode = 'normal') {
  return useQuery({
    queryKey: [...SLEEP_SESSIONS_QUERY_KEY, apiMode],
    queryFn: () => fetchSleepSessions({ mode: apiMode }),
    staleTime: 30_000, // 30 секунд данные считаются свежими (видно во вкладке Network)
    gcTime: 5 * 60_000,
    retry: 1,
  });
}

export function useCreateSleepSessionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ date, bedTime, wakeTime, quality, note }) => {
      const durationHours = calculateDurationHours(bedTime, wakeTime);
      return createSleepSession({
        date,
        bedTime,
        wakeTime,
        durationHours,
        quality: Number(quality),
        note: note.trim(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SLEEP_SESSIONS_QUERY_KEY });
    },
  });
}

export function useDeleteSleepSessionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteSleepSession(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SLEEP_SESSIONS_QUERY_KEY });
    },
  });
}
