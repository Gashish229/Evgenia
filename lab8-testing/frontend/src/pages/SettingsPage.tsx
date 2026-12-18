import { useState, type ChangeEvent } from 'react';
import { Card } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { useSleepPrefsStore } from '@store/useSleepPrefsStore';
import { parseTargetHoursInput } from '@shared/lib/sleepUtils';
import { isSleepQuality } from '@/types/sleepGuards';

export function SettingsPage() {
  const { targetHours, setTargetHours, minQuality, setMinQuality, resetFilters } =
    useSleepPrefsStore();

  const [targetRaw, setTargetRaw] = useState<string>(String(targetHours));
  const [targetError, setTargetError] = useState<string>('');

  const handleTargetChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setTargetRaw(raw);
    const parsed = parseTargetHoursInput(raw);
    if (parsed === null) {
      setTargetError('Укажите число часов от 4 до 12.');
      return;
    }
    setTargetError('');
    setTargetHours(parsed);
  };

  const handleQualityChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const parsed = Number(event.target.value);
    if (isSleepQuality(parsed)) {
      setMinQuality(parsed);
    }
  };

  return (
    <Card title="Настройки трекера сна (Zustand Store)">
      <p className="sleep-note" style={{ marginBottom: 16 }}>
        Изменения на этой странице сразу отображаются в шапке, в «Дневнике сна» и в «Аналитике»
        без перезагрузки страницы.
      </p>
      <div className="field" style={{ maxWidth: 280 }}>
        <label htmlFor="settings-target">Целевая длительность сна (часов)</label>
        <input
          id="settings-target"
          type="number"
          min="4"
          max="12"
          step="0.5"
          className="input"
          value={targetRaw}
          onChange={handleTargetChange}
        />
        {targetError ? <p className="error-text">{targetError}</p> : null}
      </div>
      <div className="field" style={{ maxWidth: 280 }}>
        <label htmlFor="settings-quality">Минимальный фильтр качества</label>
        <select
          id="settings-quality"
          className="select"
          value={minQuality}
          onChange={handleQualityChange}
        >
          <option value={1}>1+ (Показать все)</option>
          <option value={2}>2+</option>
          <option value={3}>3+</option>
          <option value={4}>4+</option>
          <option value={5}>Только 5</option>
        </select>
      </div>
      <Button variant="secondary" onClick={resetFilters}>
        Сбросить фильтры
      </Button>
    </Card>
  );
}
