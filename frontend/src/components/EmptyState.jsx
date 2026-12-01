export default function EmptyState({
  icon = '📋',
  message = 'You have no todos yet!',
  subMessage = "Click '+ Add Todo' to get started",
}) {
  return (
    <div className="empty-state" role="status">
      <div className="empty-icon" aria-hidden="true">{icon}</div>
      <p className="empty-text">{message}</p>
      {subMessage && <p className="empty-hint">{subMessage}</p>}
    </div>
  );
}
