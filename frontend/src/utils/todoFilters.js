export const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
];

export function getTodoFilterCounts(todos) {
  const list = Array.isArray(todos) ? todos : [];
  let completed = 0;
  for (const todo of list) {
    if (todo?.is_completed) completed += 1;
  }
  return {
    all: list.length,
    pending: list.length - completed,
    completed,
  };
}

export function filterTodos(todos, searchTerm = '', filter = 'all') {
  const list = Array.isArray(todos) ? todos : [];
  const normalizedQuery = typeof searchTerm === 'string' ? searchTerm.trim().toLowerCase() : '';

  return list.filter((todo) => {
    if (!todo) return false;
    if (filter === 'pending' && todo.is_completed) return false;
    if (filter === 'completed' && !todo.is_completed) return false;

    if (!normalizedQuery) return true;
    const title = (todo.title || '').toLowerCase();
    const description = (todo.description || '').toLowerCase();
    return title.includes(normalizedQuery) || description.includes(normalizedQuery);
  });
}
