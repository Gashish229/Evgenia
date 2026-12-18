import { useState } from 'react';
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
  usePatchSleepSessionMutation,
  useSleepSessionByIdQuery,
  useSleepSessionsQuery,
} from '@hooks/useSleepQueries';
import { triggerValidationError400 } from '@api/sleepApi';
import { getErrorMessage } from '@/types/sleepGuards';
import { assertNever, type SessionsViewState, type SleepQuality } from '@/types/sleep';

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

  const [demo400Message, setDemo400Message] = useState<string>('');

  const { data, isPending, isFetching, isError, error, refetch } =
    useSleepSessionsQuery(apiMode);
  const detailQuery = useSleepSessionByIdQuery(selectedSessionId);
  const createMutation = useCreateSleepSessionMutation();
  const patchMutation = usePatchSleepSessionMutation();
  const deleteMutation = useDeleteSleepSessionMutation();

  const sessions = data ?? [];
  const filteredSessions = sessions.filter((item) => item.quality >= minQuality);

  const handleTest400 = async () => {
    setDemo400Message('');
    try {
      await triggerValidationError400();
    } catch (err: unknown) {
      setDemo400Message(`HTTP 400: ${getErrorMessage(err)}`);
    }
  };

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
            title="Загрузка записей сна из NestJS + SQLite..."
            description="Выполняется GET /api/sleep."
          />
        );
      case 'error':
        return (
          <EmptyState
            title="Ошибка загрузки (HTTP 500)"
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
            updatingId={patchMutation.isPending ? (patchMutation.variables?.id ?? null) : null}
            onSelectSession={setSelectedSessionId}
            onQuickPatchQuality={(id: string, nextQuality: SleepQuality) =>
              patchMutation.mutate({ id, patch: { quality: nextQuality } })
            }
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

      <Card title="NestJS + SQLite: проверка GET, HTTP 400 и HTTP 500">
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <div className="filter-group">
            <Button
              variant={apiMode === 'normal' ? 'primary' : 'secondary'}
              onClick={() => setApiMode('normal')}
            >
              Обычный GET
            </Button>
            <Button
              variant={apiMode === 'error' ? 'danger' : 'secondary'}
              onClick={() => setApiMode('error')}
            >
              Воспроизвести HTTP 500
            </Button>
            <Button variant="secondary" onClick={() => void handleTest400()}>
              Проверить HTTP 400
            </Button>
          </div>
          <Button variant="secondary" disabled={isFetching} onClick={() => void refetch()}>
            {isFetching ? 'Обновление...' : 'Обновить из БД'}
          </Button>
        </div>
        {demo400Message ? (
          <p className="error-text" style={{ marginTop: 12, marginBottom: 0 }}>
            {demo400Message}
          </p>
        ) : null}
      </Card>

      {selectedSessionId !== null && detailQuery.data !== undefined ? (
        <Card title={`Детали записи (GET /api/sleep/${detailQuery.data.id})`} className="card">
          <div style={{ marginTop: 4 }}>
            <strong>{detailQuery.data.date}</strong> · {detailQuery.data.bedTime} →{' '}
            {detailQuery.data.wakeTime} ({detailQuery.data.durationHours} ч) · Качество:{' '}
            {detailQuery.data.quality}/5
            <p className="sleep-note">{detailQuery.data.note || 'Без заметки'}</p>
          </div>
        </Card>
      ) : null}

      <main className="main-grid" style={{ marginTop: 20 }}>
        <SleepForm
          onAddSession={(payload) => createMutation.mutateAsync(payload)}
          isSubmitting={createMutation.isPending}
          submitError={createMutation.isError ? getErrorMessage(createMutation.error) : ''}
        />

        <Card title="Дневник сна (SQLite через NestJS)">
          <SleepFilterBar
            minQuality={minQuality}
            onMinQualityChange={setMinQuality}
            targetHours={targetHours}
            onTargetHoursChange={setTargetHours}
          />

          {deleteMutation.isError ? (
            <p className="error-text">{getErrorMessage(deleteMutation.error)}</p>
          ) : null}
          {patchMutation.isError ? (
            <p className="error-text">{getErrorMessage(patchMutation.error)}</p>
          ) : null}

          {renderListByState(viewState)}
        </Card>
      </main>
    </>
  );
}
