import { useState } from 'react';
import { useSleepSessions } from '@hooks/useSleepSessions';
import { Card } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { EmptyState } from '@shared/ui/EmptyState';
import { Header } from '@components/Header';
import { SleepStats } from '@components/SleepStats';
import { SleepFilterBar } from '@components/SleepFilterBar';
import { SleepForm } from '@components/SleepForm';
import { SleepList } from '@components/SleepList';

export default function App() {
  const [apiMode, setApiMode] = useState('normal');
  const [minQuality, setMinQuality] = useState(1);
  const [targetHours, setTargetHours] = useState(8);
  const [actionError, setActionError] = useState('');

  const { sessions, isLoading, error, reload, addSession, removeSession } =
    useSleepSessions(apiMode);

  const filteredSessions = sessions.filter((item) => item.quality >= minQuality);

  const handleAddSession = async (payload) => {
    setActionError('');
    try {
      await addSession(payload);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Не удалось сохранить запись.');
    }
  };

  const handleDeleteSession = async (id) => {
    setActionError('');
    try {
      await removeSession(id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Не удалось удалить запись.');
    }
  };

  return (
    <div className="app-shell">
      <Header totalCount={sessions.length} targetHours={targetHours} />

      <SleepStats sessions={filteredSessions} targetHours={targetHours} />

      <Card title="Управление запросом API (для демонстрации на защите)" className="card" >
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <div className="filter-group">
            <span className="stat-label">Режим ответа сервера:</span>
            <Button
              variant={apiMode === 'normal' ? 'primary' : 'secondary'}
              disabled={isLoading}
              onClick={() => setApiMode('normal')}
            >
              Обычные данные
            </Button>
            <Button
              variant={apiMode === 'empty' ? 'primary' : 'secondary'}
              disabled={isLoading}
              onClick={() => setApiMode('empty')}
            >
              Пустой список
            </Button>
            <Button
              variant={apiMode === 'error' ? 'primary' : 'secondary'}
              disabled={isLoading}
              onClick={() => setApiMode('error')}
            >
              Симуляция ошибки
            </Button>
          </div>
          <Button variant="primary" disabled={isLoading} onClick={reload}>
            {isLoading ? 'Загрузка...' : 'Обновить с сервера'}
          </Button>
        </div>
      </Card>

      <main className="main-grid" style={{ marginTop: 20 }}>
        <div>
          <SleepForm onAddSession={handleAddSession} />
          {actionError ? (
            <p className="error-text" style={{ marginTop: 10 }}>
              {actionError}
            </p>
          ) : null}
        </div>

        <Card title="Дневник сна (данные с HTTP API)">
          <SleepFilterBar
            minQuality={minQuality}
            onMinQualityChange={setMinQuality}
            targetHours={targetHours}
            onTargetHoursChange={setTargetHours}
          />

          {isLoading ? (
            <EmptyState
              title="Загрузка записей сна..."
              description="Выполняется HTTP-запрос через Axios (смотрите лог request-интерсептора в консоли)."
            />
          ) : error ? (
            <EmptyState
              title="Не удалось загрузить данные"
              description={error}
              action={
                <Button variant="primary" onClick={reload}>
                  Повторить запрос
                </Button>
              }
            />
          ) : (
            <SleepList
              sessions={filteredSessions}
              targetHours={targetHours}
              onDeleteSession={handleDeleteSession}
            />
          )}
        </Card>
      </main>
    </div>
  );
}
