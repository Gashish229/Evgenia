import { Card } from '@shared/ui/Card';
import { Badge } from '@shared/ui/Badge';
import { EmptyState } from '@shared/ui/EmptyState';
import { SleepStats } from '@components/SleepStats';
import { SleepGoalPanel } from '@components/SleepGoalPanel';
import { useSleepPrefsStore } from '@store/useSleepPrefsStore';
import { useSleepSessionsQuery } from '@hooks/useSleepQueries';
import { QUALITY_LABELS } from '@shared/lib/sleepUtils';
import { toArray } from '@shared/lib/collection';
import type { SleepQuality } from '@/types/sleep';

const QUALITY_LEVELS: readonly SleepQuality[] = [5, 4, 3, 2, 1];

export function AnalyticsPage() {
  const targetHours = useSleepPrefsStore((s) => s.targetHours);
  const minQuality = useSleepPrefsStore((s) => s.minQuality);
  const selectedSessionId = useSleepPrefsStore((s) => s.selectedSessionId);
  const apiMode = useSleepPrefsStore((s) => s.apiMode);

  const { data, isPending } = useSleepSessionsQuery(apiMode);
  const sessions = toArray(data);
  const filtered = sessions.filter((s) => s.quality >= minQuality);
  const selected = sessions.find((s) => s.id === selectedSessionId) ?? null;

  if (isPending) {
    return <EmptyState title="Подготовка аналитики..." />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <SleepGoalPanel />

      <SleepStats sessions={filtered} targetHours={targetHours} />

      <Card title="Распределение ночей по качеству сна">
        <div className="sleep-list">
          {QUALITY_LEVELS.map((q) => {
            const count = sessions.filter((s) => s.quality === q).length;
            return (
              <div key={q} className="sleep-item" style={{ alignItems: 'center' }}>
                <span>
                  <strong>{q}/5</strong> — {QUALITY_LABELS[q]}
                </span>
                <Badge tone={count > 0 ? 'neutral' : 'warning'}>{count} ноч.</Badge>
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="Выбранная ночь (общее состояние Zustand)">
        {selected !== null ? (
          <div>
            <strong>{selected.date}</strong> · {selected.bedTime} → {selected.wakeTime} (
            {selected.durationHours} ч)
            <p className="sleep-note">{selected.note || 'Без заметки'}</p>
          </div>
        ) : (
          <p className="sleep-note">
            Кликните по любой карточке на странице «Дневник сна», чтобы закрепить её здесь.
          </p>
        )}
      </Card>
    </div>
  );
}
