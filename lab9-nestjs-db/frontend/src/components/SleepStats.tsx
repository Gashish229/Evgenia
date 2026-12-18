import { Card } from '@shared/ui/Card';
import { calculateSleepSummary } from '@shared/lib/sleepUtils';
import type { SleepSummaryItem } from '@/types/sleep';

export interface SleepStatsProps {
  sessions: readonly SleepSummaryItem[];
  targetHours: number;
}

export function SleepStats({ sessions, targetHours }: SleepStatsProps) {
  const summary = calculateSleepSummary(sessions, targetHours);

  return (
    <div className="stats-grid">
      <Card>
        <div className="stat-label">Средняя длительность</div>
        <div className="stat-value">{summary.avgDuration} ч</div>
        <div className="stat-sub">Цель: {targetHours} ч в сутки</div>
      </Card>
      <Card>
        <div className="stat-label">Среднее качество</div>
        <div className="stat-value">{summary.avgQuality} / 5</div>
        <div className="stat-sub">По отфильтрованным ночам</div>
      </Card>
      <Card>
        <div className="stat-label">Цель выполнена</div>
        <div className="stat-value">
          {summary.goalMetCount} из {summary.totalCount}
        </div>
        <div className="stat-sub">Ночей с нормой сна</div>
      </Card>
    </div>
  );
}
