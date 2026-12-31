import { useState } from 'react';

const formatDate = (dateStr) => {
  if (!dateStr) return '';

  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

export default function TodoCard({ todo, onToggle, onDelete }) {
  const priority = todo.priority || 'medium';

  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleToggle = async () => {
    setToggling(true);

    try {
      await onToggle(todo.id);
    } finally {
      setToggling(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${todo.title}"?`)) return;

    setDeleting(true);

    try {
      await onDelete(todo.id);
    } catch {
      setDeleting(false);
    }
  };

  return (
    <div
      className={`todo-card ${
        todo.is_completed ? 'todo-card--done' : ''
      }`}
    >
      <div className="todo-card-header">
        <div className="todo-checkbox-label">
          <input
            type="checkbox"
            className="todo-checkbox"
            checked={todo.is_completed}
            onChange={handleToggle}
            disabled={toggling}
            aria-label={`Mark "${todo.title}" as ${
              todo.is_completed ? 'incomplete' : 'complete'
            }`}
          />

          <span
            className={`todo-title ${
              todo.is_completed ? 'todo-title--done' : ''
            }`}
          >
            {todo.title}
          </span>
        </div>

        <button
          className="delete-btn"
          onClick={handleDelete}
          disabled={deleting}
          title="Delete todo"
          aria-label={`Delete "${todo.title}"`}
        >
          {deleting ? '…' : '✕'}
        </button>
      </div>

      {todo.description && (
        <p className="todo-desc">{todo.description}</p>
      )}

      <div className="todo-card-footer">
        <span className="todo-date">
          {formatDate(todo.created_at)}
        </span>

        <span className={`priority-badge priority-${priority}`}>
          {priority.toUpperCase()}
        </span>

        <span
          className={`todo-badge ${
            todo.is_completed ? 'badge-done' : 'badge-pending'
          }`}
        >
          {todo.is_completed ? 'Completed' : 'Pending'}
        </span>
      </div>
    </div>
  );
}
