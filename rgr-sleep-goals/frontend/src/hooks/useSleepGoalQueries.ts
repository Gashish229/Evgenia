import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchSleepGoalSummary, updateSleepGoal } from '@api/sleepGoalApi';
import type { SleepDebtSummary, UpdateSleepGoalPayload } from '@/types/sleepGoal';

export const SLEEP_GOAL_SUMMARY_QUERY_KEY = ['sleep-goal-summary'] as const;

export function useSleepGoalSummaryQuery() {
  return useQuery<SleepDebtSummary, Error>({
    queryKey: SLEEP_GOAL_SUMMARY_QUERY_KEY,
    queryFn: fetchSleepGoalSummary,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    retry: 1,
  });
}

export function useUpdateSleepGoalMutation() {
  const queryClient = useQueryClient();

  return useMutation<SleepDebtSummary, Error, UpdateSleepGoalPayload>({
    mutationFn: (payload) => updateSleepGoal(payload),
    onSuccess: (updatedSummary) => {
      // Обновляем кеш и помечаем данные к синхронизации без перезагрузки страницы
      queryClient.setQueryData(SLEEP_GOAL_SUMMARY_QUERY_KEY, updatedSummary);
      void queryClient.invalidateQueries({ queryKey: SLEEP_GOAL_SUMMARY_QUERY_KEY });
    },
  });
}
