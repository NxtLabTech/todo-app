import { useState } from 'react';
import { getPriorityMeta, normalizePriority, PRIORITY_OPTIONS } from '../utils/priority';

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year:   'numeric',
      month:  'short',
      day:    'numeric',
      hour:   '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

export default function TodoCard({ todo, onToggle, onDelete, onUpdate }) {
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title || '');
  const [editDescription, setEditDescription] = useState(todo.description || '');
  const [editPriority, setEditPriority] = useState(normalizePriority(todo.priority));
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const priorityMeta = getPriorityMeta(todo.priority);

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

  const startEditing = () => {
    setEditTitle(todo.title || '');
    setEditDescription(todo.description || '');
    setEditPriority(normalizePriority(todo.priority));
    setEditError('');
    setEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      setEditError('Title is required.');
      return;
    }
    if (!onUpdate) return;
    setSaving(true);
    setEditError('');
    try {
      await onUpdate(todo.id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        priority: editPriority,
      });
      setEditing(false);
    } catch {
      setEditError('Failed to update todo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`todo-card ${todo.is_completed ? 'completed' : ''}`}>
      {editing ? (
        <form className="todo-edit-form" onSubmit={handleSave}>
          {editError && <p className="form-error">⚠ {editError}</p>}
          <input
            className="form-input"
            type="text"
            value={editTitle}
            onChange={(e) => { setEditTitle(e.target.value); setEditError(''); }}
            disabled={saving}
            maxLength={255}
            aria-label="Edit todo title"
          />
          <input
            className="form-input"
            type="text"
            placeholder="Description (optional)"
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            disabled={saving}
            maxLength={1000}
            aria-label="Edit todo description"
          />
          <div className="form-priority-row">
            <label className="form-field-label" htmlFor={`edit-priority-${todo.id}`}>
              Priority
            </label>
            <select
              id={`edit-priority-${todo.id}`}
              className="form-select"
              value={editPriority}
              onChange={(e) => setEditPriority(e.target.value)}
              disabled={saving}
              aria-label="Edit priority"
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="todo-edit-actions">
            <button className="todo-save-btn" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              className="todo-cancel-btn"
              type="button"
              onClick={() => setEditing(false)}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          {/* Top row: checkbox + title + actions */}
          <div className="todo-card-top">
            <div className="todo-left">
              <input
                type="checkbox"
                className="todo-checkbox"
                checked={todo.is_completed}
                onChange={handleToggle}
                disabled={toggling}
                aria-label={`Mark "${todo.title}" as ${todo.is_completed ? 'incomplete' : 'complete'}`}
              />
              <span className={`todo-title ${todo.is_completed ? 'done' : ''}`}>
                {todo.title}
              </span>
            </div>

            <div className="todo-card-actions">
              {onUpdate && (
                <button
                  className="edit-btn"
                  type="button"
                  onClick={startEditing}
                  title="Edit todo"
                  aria-label="Edit todo"
                >
                  ✎
                </button>
              )}
              <button
                className="delete-btn"
                onClick={handleDelete}
                disabled={deleting}
                title="Delete todo"
                aria-label="Delete todo"
              >
                {deleting ? '…' : '✕'}
              </button>
            </div>
          </div>

          {/* Description */}
          {todo.description && (
            <p className="todo-desc">{todo.description}</p>
          )}

          {/* Footer: date + priority badge + status badge */}
          <div className="todo-footer">
            <span className="todo-date">
              {formatDate(todo.created_at)}
            </span>
            <div className="todo-badges">
              <span className={`todo-badge priority-badge ${priorityMeta.badgeClass}`}>
                {priorityMeta.shortLabel}
              </span>
              <span className={`todo-badge ${todo.is_completed ? 'badge-done' : 'badge-pending'}`}>
                {todo.is_completed ? 'Completed' : 'Pending'}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
