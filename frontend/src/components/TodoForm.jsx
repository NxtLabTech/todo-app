import { useState } from 'react';
import {
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  getCharLimitStatus,
  validateTodoLimits,
} from '../utils/todoLimits';

export default function TodoForm({ onSubmit }) {
  const [title,       setTitle]       = useState('');
  const [description, setDescription] = useState('');
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');

  const titleStatus = getCharLimitStatus(title, TITLE_MAX_LENGTH);
  const descStatus = getCharLimitStatus(description, DESCRIPTION_MAX_LENGTH);
  const hasLimitError = titleStatus.isExceeded || descStatus.isExceeded;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateTodoLimits(title, description);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setLoading(true);
    try {
      await onSubmit(title.trim(), description.trim());
      setTitle('');
      setDescription('');
    } catch {
      setError('Failed to add todo. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <h2 className="todo-form-heading">
        Add New Todo
      </h2>

      {error && <p className="form-error">⚠ {error}</p>}

      <div className="form-fields">
        <div className="form-field-wrap">
          <input
            className={`form-input ${titleStatus.isExceeded ? 'form-input--error' : ''}`}
            type="text"
            placeholder="What needs to be done? *"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setError(''); }}
            disabled={loading}
            aria-invalid={titleStatus.isExceeded}
            autoFocus
          />
          <p className={`char-counter ${titleStatus.statusClass}`}>
            {titleStatus.label}
            {titleStatus.isExceeded ? ' (limit exceeded)' : ''}
          </p>
        </div>

        <div className="form-field-wrap">
          <input
            className={`form-input ${descStatus.isExceeded ? 'form-input--error' : ''}`}
            type="text"
            placeholder="Add a description (optional)"
            value={description}
            onChange={(e) => { setDescription(e.target.value); setError(''); }}
            disabled={loading}
            aria-invalid={descStatus.isExceeded}
          />
          <p className={`char-counter ${descStatus.statusClass}`}>
            {descStatus.label}
            {descStatus.isExceeded ? ' (limit exceeded)' : ''}
          </p>
        </div>

        <button className="form-submit" type="submit" disabled={loading || hasLimitError}>
          {loading ? 'Adding…' : '+ Add Todo'}
        </button>
      </div>
    </form>
  );
}
