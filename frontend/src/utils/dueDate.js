const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function extractDateKey(dueDateStr) {
  if (!dueDateStr || typeof dueDateStr !== 'string') return '';
  const match = dueDateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[1]}-${match[2]}-${match[3]}`;
  }
  const parsed = new Date(dueDateStr);
  if (Number.isNaN(parsed.getTime())) return '';
  const y = parsed.getUTCFullYear();
  const m = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const d = String(parsed.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getLocalTodayKey(referenceDate = new Date()) {
  const y = referenceDate.getFullYear();
  const m = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const d = String(referenceDate.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDueDate(dueDateStr) {
  const key = extractDateKey(dueDateStr);
  if (!key) return '';
  const [year, month, day] = key.split('-').map(Number);
  const monthLabel = MONTH_NAMES[month - 1];
  if (!monthLabel) return '';
  return `Due: ${monthLabel} ${day}, ${year}`;
}

export function getDueDateStatus(dueDateStr, isCompleted = false, referenceDate = new Date()) {
  const key = extractDateKey(dueDateStr);
  if (!key) return 'none';
  if (isCompleted) return 'completed';
  const todayKey = getLocalTodayKey(referenceDate);
  if (key < todayKey) return 'overdue';
  if (key === todayKey) return 'today';
  return 'upcoming';
}

export function sortTodosByDueDate(todos, sortOrder = 'default') {
  const list = Array.isArray(todos) ? [...todos] : [];
  if (sortOrder !== 'due_asc' && sortOrder !== 'due_desc') {
    return list;
  }
  return list.sort((a, b) => {
    const keyA = extractDateKey(a?.due_date);
    const keyB = extractDateKey(b?.due_date);
    if (!keyA && !keyB) return 0;
    if (!keyA) return 1;
    if (!keyB) return -1;
    return sortOrder === 'due_asc' ? keyA.localeCompare(keyB) : keyB.localeCompare(keyA);
  });
}
