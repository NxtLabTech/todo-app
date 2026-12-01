export function computeTodoStats(todos) {
  if (!Array.isArray(todos) || todos.length === 0) {
    return { total: 0, completed: 0, pending: 0, percentage: 0 };
  }

  const total = todos.length;
  const completed = todos.filter((todo) => Boolean(todo?.is_completed)).length;
  const pending = total - completed;
  const percentage = Math.round((completed / total) * 100);

  return { total, completed, pending, percentage };
}
