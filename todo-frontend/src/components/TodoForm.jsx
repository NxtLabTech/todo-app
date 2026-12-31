
import { useState } from 'react';

export default function TodoForm({ onSubmit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await onSubmit(title.trim(), description.trim(), priority);

      setTitle('');
      setDescription('');
      setPriority('medium');
    } catch {
      setError('Failed to add todo. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <h2 className="todo-form-heading">Add New Todo</h2>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="form-fields">
        <label htmlFor="todo-title">Task title</label>
        <input
          id="todo-title"
          className="form-input"
          type="text"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError('');
          }}
          disabled={loading}
          maxLength={255}
          required
        />

        <label htmlFor="todo-description">Description</label>
        <input
          id="todo-description"
          className="form-input"
          type="text"
          placeholder="Add a description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={loading}
          maxLength={1000}
        />

        <label htmlFor="todo-priority">Priority</label>
        <select
          id="todo-priority"
          className="form-input"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          disabled={loading}
        >
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>

        <button className="form-submit" type="submit" disabled={loading}>
          {loading ? 'Adding...' : '+ Add Todo'}
        </button>
      </div>
    </form>
  );
}
