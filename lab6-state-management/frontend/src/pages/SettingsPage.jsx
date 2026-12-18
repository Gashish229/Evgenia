import { Card } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { useSleepPrefsStore } from '@store/useSleepPrefsStore';

export function SettingsPage() {
  const { targetHours, setTargetHours, minQuality, setMinQuality, resetFilters } =
    useSleepPrefsStore();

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
          value={targetHours}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (!Number.isNaN(val) && val >= 4 && val <= 12) {
              setTargetHours(val);
            }
          }}
        />
      </div>
      <div className="field" style={{ maxWidth: 280 }}>
        <label htmlFor="settings-quality">Минимальный фильтр качества</label>
        <select
          id="settings-quality"
          className="select"
          value={minQuality}
          onChange={(e) => setMinQuality(Number(e.target.value))}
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
