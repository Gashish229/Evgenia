import { Button } from '@shared/ui/Button';

export function SleepFilterBar({
  minQuality,
  onMinQualityChange,
  targetHours,
  onTargetHoursChange,
}) {
  return (
    <div className="filter-bar">
      <div className="filter-group">
        <span className="stat-label">Мин. качество:</span>
        {[1, 2, 3, 4, 5].map((q) => (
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
          value={targetHours}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (!Number.isNaN(val) && val >= 4 && val <= 12) {
              onTargetHoursChange(val);
            }
          }}
        />
      </div>
    </div>
  );
}
