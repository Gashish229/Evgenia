import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Card } from '@shared/ui/Card';
import { Badge } from '@shared/ui/Badge';
import { Button } from '@shared/ui/Button';
import { EmptyState } from '@shared/ui/EmptyState';
import {
  useSleepGoalSummaryQuery,
  useUpdateSleepGoalMutation,
} from '@hooks/useSleepGoalQueries';
import { useSleepPrefsStore } from '@store/useSleepPrefsStore';
import { formatSleepDebt, validateSleepGoalForm } from '@shared/lib/sleepGoalUtils';
import { RECOVERY_STATUS_META } from '@/types/sleepGoal';
import { getErrorMessage } from '@/types/sleepGuards';

export function SleepGoalPanel() {
  const setTargetHoursStore = useSleepPrefsStore((s) => s.setTargetHours);
  const { data: summary, isPending, isError, error, refetch } = useSleepGoalSummaryQuery();
  const updateMutation = useUpdateSleepGoalMutation();

  const [targetHoursRaw, setTargetHoursRaw] = useState<string>('8');
  const [bedtimeTarget, setBedtimeTarget] = useState<string>('23:00');
  const [waketimeTarget, setWaketimeTarget] = useState<string>('07:00');
  const [minQualityRaw, setMinQualityRaw] = useState<string>('4');
  const [formError, setFormError] = useState<string>('');
  const [savedBanner, setSavedBanner] = useState<string>('');

  useEffect(() => {
    if (summary !== undefined) {
      setTargetHoursRaw(String(summary.goal.targetHours));
      setBedtimeTarget(summary.goal.bedtimeTarget);
      setWaketimeTarget(summary.goal.waketimeTarget);
      setMinQualityRaw(String(summary.goal.minQualityGoal));
      setTargetHoursStore(summary.goal.targetHours);
    }
  }, [summary, setTargetHoursStore]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavedBanner('');
    const validation = validateSleepGoalForm({
      targetHoursRaw,
      bedtimeTarget,
      waketimeTarget,
      minQualityRaw,
    });

    if (validation.payload === null) {
      setFormError(validation.error ?? 'Проверьте введённые значения.');
      return;
    }

    setFormError('');
    try {
      const updated = await updateMutation.mutateAsync(validation.payload);
      setTargetHoursStore(updated.goal.targetHours);
      setSavedBanner('Персональная цель сна сохранена в БД, долг сна пересчитан.');
    } catch {
      // Ошибка мутации отображается ниже
    }
  };

  if (isPending) {
    return <EmptyState title="Загрузка персональной цели и расчёта долга сна..." />;
  }

  if (isError || summary === undefined) {
    return (
      <EmptyState
        title="Не удалось загрузить цель сна"
        description={getErrorMessage(error)}
        action={
          <Button variant="primary" onClick={() => void refetch()}>
            Повторить
          </Button>
        }
      />
    );
  }

  const statusMeta = RECOVERY_STATUS_META[summary.recoveryStatus];

  return (
    <div className="main-grid">
      <Card title="Персональная цель сна (БД SQLite)">
        <form onSubmit={(e) => void handleSubmit(e)}>
          <div className="field">
            <label htmlFor="goal-target-hours">Целевая длительность сна (часов/ночь)</label>
            <input
              id="goal-target-hours"
              type="number"
              min="4"
              max="12"
              step="0.5"
              className="input"
              value={targetHoursRaw}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setTargetHoursRaw(e.target.value)}
              disabled={updateMutation.isPending}
            />
          </div>
          <div className="row-2">
            <div className="field">
              <label htmlFor="goal-bedtime">Желаемый отбой</label>
              <input
                id="goal-bedtime"
                type="time"
                className="input"
                value={bedtimeTarget}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setBedtimeTarget(e.target.value)}
                disabled={updateMutation.isPending}
              />
            </div>
            <div className="field">
              <label htmlFor="goal-waketime">Желаемый подъём</label>
              <input
                id="goal-waketime"
                type="time"
                className="input"
                value={waketimeTarget}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setWaketimeTarget(e.target.value)}
                disabled={updateMutation.isPending}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="goal-min-quality">Минимальное целевое качество (1–5)</label>
            <select
              id="goal-min-quality"
              className="select"
              value={minQualityRaw}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setMinQualityRaw(e.target.value)}
              disabled={updateMutation.isPending}
            >
              <option value="5">5 — Отлично</option>
              <option value="4">4 — Хорошо</option>
              <option value="3">3 — Нормально</option>
              <option value="2">2 — Плохо</option>
              <option value="1">1 — Очень плохо</option>
            </select>
          </div>
          {formError ? <p className="error-text">{formError}</p> : null}
          {updateMutation.isError ? (
            <p className="error-text">{getErrorMessage(updateMutation.error)}</p>
          ) : null}
          {savedBanner ? (
            <p style={{ color: 'var(--success)', fontSize: '0.88rem', margin: '0 0 10px' }}>
              {savedBanner}
            </p>
          ) : null}
          <Button type="submit" disabled={updateMutation.isPending} style={{ width: '100%' }}>
            {updateMutation.isPending ? 'Сохранение цели...' : 'Сохранить цель сна'}
          </Button>
        </form>
      </Card>

      <Card title="Недельный долг сна и статус восстановления">
        <div className="filter-group" style={{ marginBottom: 14 }}>
          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
          <Badge tone="neutral">Проанализировано ночей: {summary.analyzedNights}</Badge>
        </div>

        <div className="stats-grid" style={{ marginBottom: 14 }}>
          <div className="sleep-item" style={{ flexDirection: 'column', gap: 4 }}>
            <span className="stat-label">Долг сна</span>
            <strong style={{ fontSize: '1.25rem' }} data-testid="sleep-debt-value">
              {formatSleepDebt(summary.sleepDebtHours)}
            </strong>
          </div>
          <div className="sleep-item" style={{ flexDirection: 'column', gap: 4 }}>
            <span className="stat-label">Выполнение цели</span>
            <strong style={{ fontSize: '1.25rem' }} data-testid="goal-completion-percent">
              {summary.goalCompletionPercent}%
            </strong>
          </div>
          <div className="sleep-item" style={{ flexDirection: 'column', gap: 4 }}>
            <span className="stat-label">Факт / План</span>
            <strong style={{ fontSize: '1.15rem' }}>
              {summary.totalSleepHours} ч / {summary.expectedSleepHours} ч
            </strong>
          </div>
        </div>

        <p className="sleep-note" style={{ fontSize: '0.95rem', color: 'var(--text)' }} data-testid="sleep-recommendation">
          {summary.recommendation}
        </p>
        <p className="sleep-note">
          Целевой график: {summary.goal.bedtimeTarget} → {summary.goal.waketimeTarget} (
          {summary.goal.targetHours} ч/ночь) · Качественных ночей: {summary.qualityMetNights} из{' '}
          {summary.analyzedNights}
        </p>
      </Card>
    </div>
  );
}
