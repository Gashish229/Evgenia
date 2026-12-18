import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Card } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { useLocalStorage } from '@hooks/useLocalStorage';
import { isSleepQuality } from '@/types/sleepGuards';
import type { SleepFormDraft, SleepQuality } from '@/types/sleep';

export interface SleepFormProps {
  onAddSession: (draft: SleepFormDraft) => Promise<unknown>;
  isSubmitting?: boolean;
  submitError?: string;
}

const isString = (value: unknown): value is string => typeof value === 'string';

export function SleepForm({
  onAddSession,
  isSubmitting = false,
  submitError = '',
}: SleepFormProps) {
  const [date, setDate] = useState<string>('2026-10-25');
  const [bedTime, setBedTime] = useState<string>('23:00');
  const [wakeTime, setWakeTime] = useState<string>('07:00');
  const [qualityRaw, setQualityRaw] = useState<string>('4');
  // Используем собственный generic-хук useLocalStorage<string> для черновика заметки
  const [note, setNote] = useLocalStorage<string>('somnia-note-draft', '', isString);
  const [localError, setLocalError] = useState<string>('');

  const handleQualityChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setQualityRaw(event.target.value);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numericQuality = Number(qualityRaw);
    if (!date || !bedTime || !wakeTime) {
      setLocalError('Заполните дату, время отхода ко сну и пробуждения.');
      return;
    }
    if (!isSleepQuality(numericQuality)) {
      setLocalError('Оценка качества сна должна быть числом от 1 до 5.');
      return;
    }

    const quality: SleepQuality = numericQuality;
    setLocalError('');
    try {
      await onAddSession({ date, bedTime, wakeTime, quality, note });
      setNote('');
    } catch {
      // Ошибка отображается через submitError из мутации
    }
  };

  return (
    <Card title="Добавить запись сна">
      <form onSubmit={(e) => void handleSubmit(e)}>
        <div className="field">
          <label htmlFor="sleep-date">Дата</label>
          <input
            id="sleep-date"
            type="date"
            className="input"
            value={date}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setDate(e.target.value)}
            disabled={isSubmitting}
          />
        </div>
        <div className="row-2">
          <div className="field">
            <label htmlFor="bed-time">Отбой</label>
            <input
              id="bed-time"
              type="time"
              className="input"
              value={bedTime}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setBedTime(e.target.value)}
              disabled={isSubmitting}
            />
          </div>
          <div className="field">
            <label htmlFor="wake-time">Подъём</label>
            <input
              id="wake-time"
              type="time"
              className="input"
              value={wakeTime}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setWakeTime(e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="sleep-quality">Качество сна (1–5)</label>
          <select
            id="sleep-quality"
            className="select"
            value={qualityRaw}
            onChange={handleQualityChange}
            disabled={isSubmitting}
          >
            <option value="5">5 — Отлично</option>
            <option value="4">4 — Хорошо</option>
            <option value="3">3 — Нормально</option>
            <option value="2">2 — Плохо</option>
            <option value="1">1 — Очень плохо</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="sleep-note">Заметка (черновик сохраняется в localStorage)</label>
          <textarea
            id="sleep-note"
            rows={3}
            className="textarea"
            placeholder="Например: чтение книги перед сном"
            value={note}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value)}
            disabled={isSubmitting}
          />
        </div>
        {localError ? <p className="error-text">{localError}</p> : null}
        {submitError ? <p className="error-text">{submitError}</p> : null}
        <Button type="submit" disabled={isSubmitting} style={{ width: '100%' }}>
          {isSubmitting ? 'Сохранение на сервере...' : 'Сохранить ночь'}
        </Button>
      </form>
    </Card>
  );
}
