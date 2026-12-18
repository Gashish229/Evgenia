import { Badge } from '@shared/ui/Badge';
import { Button } from '@shared/ui/Button';
import { getQualityTone, QUALITY_LABELS } from '@shared/lib/sleepUtils';
import type { SleepSession } from '@/types/sleep';

export interface SleepCardProps {
  session: SleepSession;
  targetHours: number;
  isSelected?: boolean;
  isDeleting?: boolean;
  onSelect?: (id: string) => void;
  onDelete: (id: string) => void;
}

export function SleepCard({
  session,
  targetHours,
  isSelected = false,
  isDeleting = false,
  onSelect,
  onDelete,
}: SleepCardProps) {
  const goalMet = session.durationHours >= targetHours;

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
      <Button variant="danger" disabled={isDeleting} onClick={() => onDelete(session.id)}>
        {isDeleting ? 'Удаление...' : 'Удалить'}
      </Button>
    </article>
  );
}
