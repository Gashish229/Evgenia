import { EmptyState } from '@shared/ui/EmptyState';
import { SleepCard } from '@components/SleepCard';

export function SleepList({
  sessions,
  targetHours,
  selectedSessionId,
  deletingId,
  onSelectSession,
  onDeleteSession,
}) {
  if (!sessions.length) {
    return (
      <EmptyState
        title="Записей сна не найдено"
        description="Измените фильтр качества или добавьте новую ночь слева."
      />
    );
  }

  return (
    <div className="sleep-list">
      {sessions.map((session) => (
        <SleepCard
          key={session.id}
          session={session}
          targetHours={targetHours}
          isSelected={selectedSessionId === session.id}
          isDeleting={deletingId === session.id}
          onSelect={onSelectSession}
          onDelete={onDeleteSession}
        />
      ))}
    </div>
  );
}
