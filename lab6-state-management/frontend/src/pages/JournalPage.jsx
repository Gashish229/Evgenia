import { Card } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { EmptyState } from '@shared/ui/EmptyState';
import { SleepStats } from '@components/SleepStats';
import { SleepFilterBar } from '@components/SleepFilterBar';
import { SleepForm } from '@components/SleepForm';
import { SleepList } from '@components/SleepList';
import { useSleepPrefsStore } from '@store/useSleepPrefsStore';
import {
  useCreateSleepSessionMutation,
  useDeleteSleepSessionMutation,
  useSleepSessionsQuery,
} from '@hooks/useSleepQueries';

export function JournalPage() {
  const {
    targetHours,
    setTargetHours,
    minQuality,
    setMinQuality,
    selectedSessionId,
    setSelectedSessionId,
    apiMode,
    setApiMode,
  } = useSleepPrefsStore();

  const { data: sessions = [], isPending, isFetching, isError, error, refetch } =
    useSleepSessionsQuery(apiMode);
  const createMutation = useCreateSleepSessionMutation();
  const deleteMutation = useDeleteSleepSessionMutation();

  const filteredSessions = sessions.filter((item) => item.quality >= minQuality);

  return (
    <>
      <SleepStats sessions={filteredSessions} targetHours={targetHours} />

      <Card title="Кеш и режим API (TanStack Query)">
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <div className="filter-group">
            <span className="stat-label">Режим:</span>
            <Button
              variant={apiMode === 'normal' ? 'primary' : 'secondary'}
              onClick={() => setApiMode('normal')}
            >
              Обычный
            </Button>
            <Button
              variant={apiMode === 'empty' ? 'primary' : 'secondary'}
              onClick={() => setApiMode('empty')}
            >
              Пустой список
            </Button>
            <Button
              variant={apiMode === 'error' ? 'primary' : 'secondary'}
              onClick={() => setApiMode('error')}
            >
              Ошибка API
            </Button>
          </div>
          <Button variant="secondary" disabled={isFetching} onClick={() => refetch()}>
            {isFetching ? 'Обновление...' : 'Обновить принудительно'}
          </Button>
        </div>
      </Card>

      <main className="main-grid" style={{ marginTop: 20 }}>
        <SleepForm
          onAddSession={(payload) => createMutation.mutateAsync(payload)}
          isSubmitting={createMutation.isPending}
          submitError={createMutation.isError ? createMutation.error.message : ''}
        />

        <Card title="Дневник сна">
          <SleepFilterBar
            minQuality={minQuality}
            onMinQualityChange={setMinQuality}
            targetHours={targetHours}
            onTargetHoursChange={setTargetHours}
          />

          {deleteMutation.isError ? (
            <p className="error-text">{deleteMutation.error.message}</p>
          ) : null}

          {isPending ? (
            <EmptyState
              title="Загрузка записей сна..."
              description="Запрос выполняется через TanStack Query + Axios."
            />
          ) : isError ? (
            <EmptyState
              title="Ошибка загрузки"
              description={error.message}
              action={
                <Button variant="primary" onClick={() => refetch()}>
                  Повторить
                </Button>
              }
            />
          ) : (
            <SleepList
              sessions={filteredSessions}
              targetHours={targetHours}
              selectedSessionId={selectedSessionId}
              deletingId={deleteMutation.isPending ? deleteMutation.variables : null}
              onSelectSession={setSelectedSessionId}
              onDeleteSession={(id) => deleteMutation.mutate(id)}
            />
          )}
        </Card>
      </main>
    </>
  );
}
