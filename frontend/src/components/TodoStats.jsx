
export default function TodoStats({ total, completed, pending }) {
  const percentage =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="todo-stats">
      <div className="stats-cards">
        <div className="stats-card">
          <p className="stats-label">Total Todos</p>
          <h2>{total}</h2>
        </div>

        <div className="stats-card stats-card--completed">
          <p className="stats-label">Completed</p>
          <h2>{completed} ✅</h2>
        </div>

        <div className="stats-card stats-card--pending">
          <p className="stats-label">Pending</p>
          <h2>{pending} ⏳</h2>
        </div>
      </div>

      <div className="progress-section">
        <div className="progress-header">
          <span>Todo Progress</span>
          <span>{percentage}% Complete</span>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Todo completion progress"
        >
          <div
            className="progress-fill"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}
