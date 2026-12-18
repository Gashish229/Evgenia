import { useState, type ChangeEvent } from 'react';
import { Button } from '@shared/ui/Button';
import { parseTargetHoursInput } from '@shared/lib/sleepUtils';
import type { SleepQuality } from '@/types/sleep';

const QUALITY_OPTIONS: readonly SleepQuality[] = [1, 2, 3, 4, 5];

export interface SleepFilterBarProps {
  minQuality: SleepQuality;
  onMinQualityChange: (quality: SleepQuality) => void;
  targetHours: number;
  onTargetHoursChange: (hours: number) => void;
}

export function SleepFilterBar({
  minQuality,
  onMinQualityChange,
  targetHours,
  onTargetHoursChange,
}: SleepFilterBarProps) {
  // Число из поля формы хранится как строка, затем валидируется перед передачей
  const [targetInput, setTargetInput] = useState<string>(String(targetHours));
  const [inputError, setInputError] = useState<string>('');

  const handleTargetChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setTargetInput(raw);
    const parsed = parseTargetHoursInput(raw);
    if (parsed === null) {
      setInputError('Введите число от 4 до 12');
      return;
    }
    setInputError('');
    onTargetHoursChange(parsed);
  };

  return (
    <div className="filter-bar">
      <div className="filter-group">
        <span className="stat-label">Мин. качество:</span>
        {QUALITY_OPTIONS.map((q) => (
          <Button
            key={q}
            variant={minQuality === q ? 'primary' : 'secondary'}
            onClick={() => onMinQualityChange(q)}
          >
            {q}+
          </Button>
        ))}
      </div>
      <div className="filter-group">
        <label htmlFor="target-hours" className="stat-label">
          Цель сна (ч):
        </label>
        <input
          id="target-hours"
          type="number"
          min="4"
          max="12"
          step="0.5"
          className="input"
          style={{ width: 84 }}
          value={targetInput}
          onChange={handleTargetChange}
        />
        {inputError ? <span className="error-text" style={{ margin: 0 }}>{inputError}</span> : null}
      </div>
    </div>
  );
}
