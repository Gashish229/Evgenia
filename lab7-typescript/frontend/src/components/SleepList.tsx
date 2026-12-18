import { EmptyState } from '@shared/ui/EmptyState';
import { SleepCard } from '@components/SleepCard';
import type { SleepSession } from '@/types/sleep';

export interface SleepListProps {
  sessions: readonly SleepSession[];
  targetHours: number;
  selectedSessionId: string | null;
  deletingId: string | null;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
}

export function SleepList({
  sessions,
  targetHours,
  selectedSessionId,
  deletingId,
  onSelectSession,
  onDeleteSession,
}: SleepListProps) {
  if (sessions.length === 0) {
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
