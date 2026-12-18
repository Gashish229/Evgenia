import { useState } from 'react';
import { Card } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';

export function SleepForm({ onAddSession, isSubmitting = false, submitError = '' }) {
  const [date, setDate] = useState('2026-10-18');
  const [bedTime, setBedTime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [quality, setQuality] = useState('4');
  const [note, setNote] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!date || !bedTime || !wakeTime) {
      setLocalError('Заполните дату, время отхода ко сну и пробуждения.');
      return;
    }
    setLocalError('');
    await onAddSession({ date, bedTime, wakeTime, quality: Number(quality), note });
    setNote('');
  };

  return (
    <Card title="Добавить запись сна">
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="sleep-date">Дата</label>
          <input
            id="sleep-date"
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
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
              onChange={(e) => setBedTime(e.target.value)}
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
              onChange={(e) => setWakeTime(e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="sleep-quality">Качество сна (1–5)</label>
          <select
            id="sleep-quality"
            className="select"
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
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
          <label htmlFor="sleep-note">Заметка</label>
          <textarea
            id="sleep-note"
            rows={3}
            className="textarea"
            placeholder="Например: без кофеина после 16:00"
            value={note}
            onChange={(e) => setNote(e.target.value)}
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
