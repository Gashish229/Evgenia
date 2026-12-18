import { Badge } from '@shared/ui/Badge';

export function Header({ totalCount, targetHours }) {
  return (
    <header className="app-header">
      <div>
        <h1 className="brand-title">Somnia — Трекер сна</h1>
        <p className="brand-subtitle">
          Лабораторная работа 4: модульность, алиасы, shared-слой и собственный хук
        </p>
      </div>
      <div className="filter-group">
        <Badge tone="neutral">Записей: {totalCount}</Badge>
        <Badge tone="success">Цель: {targetHours} ч/ночь</Badge>
      </div>
    </header>
  );
}
