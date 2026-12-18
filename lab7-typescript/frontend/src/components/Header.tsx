import { NavLink } from 'react-router-dom';
import { Badge } from '@shared/ui/Badge';
import { useSleepPrefsStore } from '@store/useSleepPrefsStore';

export function Header() {
  const targetHours = useSleepPrefsStore((s) => s.targetHours);
  const minQuality = useSleepPrefsStore((s) => s.minQuality);

  return (
    <header className="app-header">
      <div>
        <h1 className="brand-title">Somnia — Трекер сна</h1>
        <p className="brand-subtitle">
          Лабораторная работа 7: строгая типизация TypeScript (strict + guards + generics)
        </p>
      </div>
      <nav className="nav-bar" aria-label="Основная навигация">
        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Дневник сна
        </NavLink>
        <NavLink
          to="/analytics"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Аналитика
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Настройки
        </NavLink>
      </nav>
      <div className="filter-group">
        <Badge tone="success">Цель: {targetHours} ч</Badge>
        <Badge tone="neutral">Фильтр: {minQuality}+</Badge>
      </div>
    </header>
  );
}
