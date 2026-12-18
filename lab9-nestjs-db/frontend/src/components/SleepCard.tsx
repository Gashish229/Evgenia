import { Badge } from '@shared/ui/Badge';
import { Button } from '@shared/ui/Button';
import { getQualityTone, QUALITY_LABELS } from '@shared/lib/sleepUtils';
import type { SleepQuality, SleepSession } from '@/types/sleep';

export interface SleepCardProps {
  session: SleepSession;
  targetHours: number;
  isSelected?: boolean;
  isDeleting?: boolean;
  isUpdating?: boolean;
  onSelect?: (id: string) => void;
  onQuickPatchQuality?: (id: string, nextQuality: SleepQuality) => void;
  onDelete: (id: string) => void;
}

const NEXT_QUALITY: Record<SleepQuality, SleepQuality> = {
  1: 2,
  2: 3,
  3: 4,
  4: 5,
  5: 1,
};

export function SleepCard({
  session,
  targetHours,
  isSelected = false,
  isDeleting = false,
  isUpdating = false,
  onSelect,
  onQuickPatchQuality,
  onDelete,
}: SleepCardProps) {
  const goalMet = session.durationHours >= targetHours;
  const nextQuality: SleepQuality = NEXT_QUALITY[session.quality];

  return (
    <article className={`sleep-item ${isSelected ? 'sleep-item-selected' : ''}`}>
      <div
        style={{ cursor: onSelect ? 'pointer' : 'default' }}
        onClick={() => onSelect?.(session.id)}
      >
        <div className="sleep-item-meta">
          <span className="sleep-date">{session.date}</span>
          <span className="sleep-time">
            {session.bedTime} → {session.wakeTime} ({session.durationHours} ч)
          </span>
          <Badge tone={getQualityTone(session.quality)}>
            {session.quality}/5 · {QUALITY_LABELS[session.quality]}
          </Badge>
          <Badge tone={goalMet ? 'success' : 'warning'}>
            {goalMet ? 'Норма выполнена' : 'Недосып'}
          </Badge>
        </div>
        {session.note ? <p className="sleep-note">{session.note}</p> : null}
      </div>
      <div className="filter-group">
        {onQuickPatchQuality ? (
          <Button
            variant="secondary"
            disabled={isUpdating}
            onClick={() => onQuickPatchQuality(session.id, nextQuality)}
            title="PATCH-запрос: меняет только поле quality в БД"
          >
            PATCH: {nextQuality}/5
          </Button>
        ) : null}
        <Button variant="danger" disabled={isDeleting} onClick={() => onDelete(session.id)}>
          {isDeleting ? 'Удаление...' : 'Удалить'}
        </Button>
      </div>
    </article>
  );
}
