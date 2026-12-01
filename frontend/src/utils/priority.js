export const PRIORITY_OPTIONS = [
  { value: 'high', label: '🔴 High Priority', shortLabel: 'High' },
  { value: 'medium', label: '🟡 Medium Priority', shortLabel: 'Medium' },
  { value: 'low', label: '🟢 Low Priority', shortLabel: 'Low' },
];

const PRIORITY_RANK = {
  high: 0,
  medium: 1,
  low: 2,
};

const PRIORITY_META = {
  high: {
    value: 'high',
    label: '🔴 High Priority',
    shortLabel: '🔴 High',
    badgeClass: 'priority-badge--high',
  },
  medium: {
    value: 'medium',
    label: '🟡 Medium Priority',
    shortLabel: '🟡 Medium',
    badgeClass: 'priority-badge--medium',
  },
  low: {
    value: 'low',
    label: '🟢 Low Priority',
    shortLabel: '🟢 Low',
    badgeClass: 'priority-badge--low',
  },
};

export function normalizePriority(priority) {
  if (typeof priority !== 'string') return 'medium';
  const normalized = priority.trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(PRIORITY_META, normalized)
    ? normalized
    : 'medium';
}

export function getPriorityMeta(priority) {
  return PRIORITY_META[normalizePriority(priority)];
}

export function sortTodosByPriority(todos, sortOrder = 'priority_desc') {
  if (!Array.isArray(todos)) return [];
  const copy = [...todos];

  if (sortOrder === 'newest') {
    return copy.sort((a, b) => {
      const aTime = a?.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b?.created_at ? new Date(b.created_at).getTime() : 0;
      return bTime - aTime;
    });
  }

  const direction = sortOrder === 'priority_asc' ? -1 : 1;
  return copy.sort((a, b) => {
    const aRank = PRIORITY_RANK[normalizePriority(a?.priority)];
    const bRank = PRIORITY_RANK[normalizePriority(b?.priority)];
    if (aRank !== bRank) return (aRank - bRank) * direction;
    const aTime = a?.created_at ? new Date(a.created_at).getTime() : 0;
    const bTime = b?.created_at ? new Date(b.created_at).getTime() : 0;
    return bTime - aTime;
  });
}
