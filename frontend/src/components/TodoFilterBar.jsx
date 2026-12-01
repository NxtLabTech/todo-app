import { FILTER_OPTIONS } from '../utils/todoFilters';

export default function TodoFilterBar({
  searchTerm,
  onSearchChange,
  filter,
  onFilterChange,
  counts,
}) {
  return (
    <div className="filter-bar">
      <div className="search-wrap">
        <input
          type="search"
          className="form-input search-input"
          placeholder="Search todos by title or description…"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search todos"
        />
        {searchTerm && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      <div className="filter-buttons" role="group" aria-label="Filter todos by status">
        {FILTER_OPTIONS.map((opt) => {
          const isActive = filter === opt.id;
          const count = counts[opt.id] ?? 0;
          return (
            <button
              key={opt.id}
              type="button"
              className={`filter-btn ${isActive ? 'filter-btn--active' : ''}`}
              onClick={() => onFilterChange(opt.id)}
              aria-pressed={isActive}
            >
              {opt.label} ({count})
            </button>
          );
        })}
      </div>
    </div>
  );
}
