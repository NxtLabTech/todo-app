export const toggleTodoCompletion = (todo, onToggle) =>
  onToggle(todo.id, !todo.is_completed);
