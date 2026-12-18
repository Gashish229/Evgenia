import { Link } from 'react-router-dom';
import { EmptyState } from '@shared/ui/EmptyState';

export function NotFoundPage() {
  return (
    <EmptyState
      title="404 — Страница не найдена"
      description="Запрошенный маршрут не существует в трекере сна Somnia."
      action={
        <Link to="/" className="btn btn-primary" style={{ textDecoration: 'none' }}>
          Вернуться в дневник сна
        </Link>
      }
    />
  );
}
