import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSleepSession,
  deleteSleepSession,
  fetchSleepSessions,
} from '@api/sleepApi';
import { calculateDurationHours } from '@shared/lib/sleepUtils';
import type { ApiMode, SleepFormDraft, SleepSession } from '@/types/sleep';

export const SLEEP_SESSIONS_QUERY_KEY = ['sleep-sessions'] as const;

export function useSleepSessionsQuery(apiMode: ApiMode = 'normal') {
  return useQuery<SleepSession[], Error>({
    queryKey: [...SLEEP_SESSIONS_QUERY_KEY, apiMode],
    queryFn: () => fetchSleepSessions(apiMode),
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    retry: 1,
  });
}

export function useCreateSleepSessionMutation() {
  const queryClient = useQueryClient();

  return useMutation<SleepSession, Error, SleepFormDraft>({
    mutationFn: (draft) => {
      const durationHours = calculateDurationHours(draft.bedTime, draft.wakeTime);
      return createSleepSession({
        date: draft.date,
        bedTime: draft.bedTime,
        wakeTime: draft.wakeTime,
        durationHours,
        quality: draft.quality,
        note: draft.note.trim(),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SLEEP_SESSIONS_QUERY_KEY });
    },
  });
}

export function useDeleteSleepSessionMutation() {
  const queryClient = useQueryClient();

  return useMutation<{ deletedId: string }, Error, string>({
    mutationFn: (id) => deleteSleepSession(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SLEEP_SESSIONS_QUERY_KEY });
    },
  });
}
