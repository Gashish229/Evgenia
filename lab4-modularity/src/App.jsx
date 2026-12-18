import { useSleepTracker } from '@hooks/useSleepTracker';
import { Card } from '@shared/ui/Card';
import { Header } from '@components/Header';
import { SleepStats } from '@components/SleepStats';
import { SleepFilterBar } from '@components/SleepFilterBar';
import { SleepForm } from '@components/SleepForm';
import { SleepList } from '@components/SleepList';

export default function App() {
  const {
    sessions,
    filteredSessions,
    minQuality,
    setMinQuality,
    targetHours,
    setTargetHours,
    addSession,
    deleteSession,
  } = useSleepTracker();

  return (
    <div className="app-shell">
      <Header totalCount={sessions.length} targetHours={targetHours} />

      {/* От одного состояния (filteredSessions и targetHours) зависят Header, SleepStats и SleepList */}
      <SleepStats sessions={filteredSessions} targetHours={targetHours} />

      <main className="main-grid">
        <SleepForm onAddSession={addSession} />

        <Card title="Дневник сна">
          <SleepFilterBar
            minQuality={minQuality}
            onMinQualityChange={setMinQuality}
            targetHours={targetHours}
            onTargetHoursChange={setTargetHours}
          />
          <SleepList
            sessions={filteredSessions}
            targetHours={targetHours}
            onDeleteSession={deleteSession}
          />
        </Card>
      </main>
    </div>
  );
}
