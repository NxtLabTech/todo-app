import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TodoForm from '../components/TodoForm';
import TodoCard from '../components/TodoCard';
import { getAllTodos, createTodo, updateTodo, toggleComplete, deleteTodo, summarizeTodos } from '../api';
import { sortTodosByPriority } from '../utils/priority';

export default function TodoPage() {
  const [todos,          setTodos]          = useState([]);
  const [sortOrder,      setSortOrder]      = useState('priority_desc');
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState(null);
  const [summary,        setSummary]        = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError,   setSummaryError]   = useState(null);
  const [showSummary,    setShowSummary]    = useState(false);
  const navigate = useNavigate();

  const username = localStorage.getItem('username') || 'there';

  const fetchTodos = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getAllTodos();
      setTodos(data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleLogout();
      } else {
        setError('Could not connect to the server. Check your internet connection or try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTodos(); }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
    navigate('/login', { replace: true });
  };

  const handleCreate = async (title, description, priority) => {
    const { data } = await createTodo(title, description, priority);
    setTodos(prev => [data, ...prev]);
  };

  const handleUpdate = async (id, updates) => {
    const { data } = await updateTodo(id, updates);
    setTodos(prev => prev.map(t => t.id === id ? data : t));
  };

  const handleToggle = async (id) => {
    const { data } = await toggleComplete(id);
    setTodos(prev => prev.map(t => t.id === id ? data : t));
  };

  const handleDelete = async (id) => {
    await deleteTodo(id);
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  const handleSummarize = async () => {
    setSummaryLoading(true);
    setSummaryError(null);
    setSummary(null);
    setShowSummary(true);
    try {
      const { data } = await summarizeTodos();
      setSummary(data.summary);
    } catch {
      setSummaryError('Could not generate summary. Try again!');
    } finally {
      setSummaryLoading(false);
    }
  };

  const closeSummary = () => {
    setShowSummary(false);
    setSummary(null);
    setSummaryError(null);
  };

  const completedCount = todos.filter(t => t.is_completed).length;
  const visibleTodos = sortTodosByPriority(todos, sortOrder);

  return (
    <div>
      <header className="header">
        <div className="header-inner">
          <div className="header-logo">✓</div>
          <div className="header-text">
            <h1 className="header-title">My Todo List</h1>
            <p className="header-sub">Welcome back, {username}!</p>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="main">
        <TodoForm onSubmit={handleCreate} />

        {todos.length > 0 && !loading && (
          <div className="stats">
            <span>{todos.length} total</span>
            <span className="stats-dot">·</span>
            <span className="stats-done">{completedCount} completed</span>
            <span className="stats-dot">·</span>
            <span className="stats-todo">{todos.length - completedCount} pending</span>
          </div>
        )}

        <div className="summarize-wrap">
          <button
            className="btn btn-ai"
            onClick={handleSummarize}
            disabled={summaryLoading || todos.length === 0}
          >
            {summaryLoading ? (
              <>
                <span className="spinner-inline" />
                AI is analyzing your todos…
              </>
            ) : (
              '✨ Summarize My Todos'
            )}
          </button>
        </div>

        {showSummary && (
          <div className="ai-summary-card">
            <div className="ai-summary-header">
              <span className="ai-summary-title">✨ AI Summary</span>
              <button className="ai-summary-close" onClick={closeSummary} aria-label="Close summary">
                ✕
              </button>
            </div>
            {summaryLoading ? (
              <p className="ai-summary-text">AI is analyzing your todos…</p>
            ) : summaryError ? (
              <p className="ai-summary-error">{summaryError}</p>
            ) : (
              <p className="ai-summary-text">{summary}</p>
            )}
          </div>
        )}

        {loading && (
          <div className="spinner-wrap">
            <div className="spinner" />
            <p className="spinner-label">Loading your todos…</p>
          </div>
        )}

        {error && !loading && (
          <div className="error-banner">
            <span>⚠ {error}</span>
            <button className="retry-btn" onClick={fetchTodos}>Retry</button>
          </div>
        )}

        {!loading && !error && todos.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p className="empty-text">No todos yet!</p>
            <p className="empty-hint">Use the form above to add your first task.</p>
          </div>
        )}

        {!loading && !error && todos.length > 0 && (
          <>
            <div className="todo-sort-bar">
              <label className="todo-sort-label" htmlFor="todo-sort-select">
                Sort by:
              </label>
              <select
                id="todo-sort-select"
                className="todo-sort-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="priority_desc">Priority (High → Low)</option>
                <option value="priority_asc">Priority (Low → High)</option>
                <option value="newest">Newest First</option>
              </select>
            </div>

            <ul className="todo-list">
              {visibleTodos.map(todo => (
                <li key={todo.id}>
                  <TodoCard
                    todo={todo}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                    onUpdate={handleUpdate}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  );
}
