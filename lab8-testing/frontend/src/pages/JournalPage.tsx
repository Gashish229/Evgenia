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
import { getErrorMessage } from '@/types/sleepGuards';
import { assertNever, type SessionsViewState } from '@/types/sleep';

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

  const { data, isPending, isFetching, isError, error, refetch } =
    useSleepSessionsQuery(apiMode);
  const createMutation = useCreateSleepSessionMutation();
  const deleteMutation = useDeleteSleepSessionMutation();

  const sessions = data ?? [];
  const filteredSessions = sessions.filter((item) => item.quality >= minQuality);

  // Формируем discriminated union и разбираем его по полю-метке status
  const viewState: SessionsViewState = isPending
    ? { status: 'loading' }
    : isError
      ? { status: 'error', message: getErrorMessage(error) }
      : filteredSessions.length === 0
        ? { status: 'empty' }
        : { status: 'ready', items: filteredSessions };

  const renderListByState = (state: SessionsViewState) => {
    switch (state.status) {
      case 'loading':
        return (
          <EmptyState
            title="Загрузка записей сна..."
            description="Данные валидируются через type guard (unknown -> SleepSession[])."
          />
        );
      case 'error':
        return (
          <EmptyState
            title="Ошибка загрузки"
            description={state.message}
            action={
              <Button variant="primary" onClick={() => void refetch()}>
                Повторить
              </Button>
            }
          />
        );
      case 'empty':
        return (
          <EmptyState
            title="Записей сна не найдено"
            description="Измените фильтр качества или добавьте новую ночь слева."
          />
        );
      case 'ready':
        return (
          <SleepList
            sessions={state.items}
            targetHours={targetHours}
            selectedSessionId={selectedSessionId}
            deletingId={deleteMutation.isPending ? (deleteMutation.variables ?? null) : null}
            onSelectSession={setSelectedSessionId}
            onDeleteSession={(id: string) => deleteMutation.mutate(id)}
          />
        );
      default:
        return assertNever(state);
    }
  };

  return (
    <>
      <SleepStats sessions={filteredSessions} targetHours={targetHours} />

      <Card title="Кеш и режим API (TanStack Query + TypeScript)">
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
          <Button variant="secondary" disabled={isFetching} onClick={() => void refetch()}>
            {isFetching ? 'Обновление...' : 'Обновить принудительно'}
          </Button>
        </div>
      </Card>

      <main className="main-grid" style={{ marginTop: 20 }}>
        <SleepForm
          onAddSession={(payload) => createMutation.mutateAsync(payload)}
          isSubmitting={createMutation.isPending}
          submitError={createMutation.isError ? getErrorMessage(createMutation.error) : ''}
        />

        <Card title="Дневник сна">
          <SleepFilterBar
            minQuality={minQuality}
            onMinQualityChange={setMinQuality}
            targetHours={targetHours}
            onTargetHoursChange={setTargetHours}
          />

          {deleteMutation.isError ? (
            <p className="error-text">{getErrorMessage(deleteMutation.error)}</p>
          ) : null}

          {renderListByState(viewState)}
        </Card>
      </main>
    </>
  );
}
