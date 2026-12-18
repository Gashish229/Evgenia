export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      {description ? <p style={{ margin: '8px 0 14px' }}>{description}</p> : null}
      {action || null}
    </div>
  );
}
