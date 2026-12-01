import { computeTodoStats } from '../utils/todoStats';

export default function TodoStats({ todos }) {
  const { total, completed, pending, percentage } = computeTodoStats(todos);

  return (
    <section className="stats-dashboard" aria-label="Todo completion statistics">
      <div className="stats-cards">
        <div className="stat-card stat-card--total">
          <span className="stat-label">Total Todos</span>
          <strong className="stat-value">{total}</strong>
        </div>
        <div className="stat-card stat-card--completed">
          <span className="stat-label">Completed ✅</span>
          <strong className="stat-value">{completed}</strong>
        </div>
        <div className="stat-card stat-card--pending">
          <span className="stat-label">Pending ⏳</span>
          <strong className="stat-value">{pending}</strong>
        </div>
      </div>

      <div className="stats-progress-wrap">
        <div className="stats-progress-header">
          <span className="stats-progress-title">Overall Progress</span>
          <span className="stats-progress-pct">{percentage}% Complete</span>
        </div>
        <div
          className="stats-progress-track"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${percentage}% Complete`}
        >
          <div
            className="stats-progress-fill"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </section>
  );
}
