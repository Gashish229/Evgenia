import { Badge } from '@shared/ui/Badge';
import { Button } from '@shared/ui/Button';
import { getQualityTone, QUALITY_LABELS } from '@shared/lib/sleepUtils';

export function SleepCard({ session, targetHours, onDelete }) {
  const goalMet = session.durationHours >= targetHours;

  return (
    <article className="sleep-item">
      <div>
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
      <Button variant="danger" onClick={() => onDelete(session.id)}>
        Удалить
      </Button>
    </article>
  );
}
