export const TITLE_MAX_LENGTH = 100;
export const DESCRIPTION_MAX_LENGTH = 500;
export const WARNING_THRESHOLD_RATIO = 0.8;

export function getCharLimitStatus(value, maxLength) {
  const safeValue = typeof value === 'string' ? value : '';
  const length = safeValue.length;
  const warningAt = Math.ceil(maxLength * WARNING_THRESHOLD_RATIO);
  const isExceeded = length > maxLength;
  const isWarning = !isExceeded && length >= warningAt;
  const statusClass = isExceeded
    ? 'char-counter--error'
    : isWarning
      ? 'char-counter--warn'
      : '';

  return {
    length,
    maxLength,
    isWarning,
    isExceeded,
    statusClass,
    label: `${length}/${maxLength} characters`,
  };
}

export function validateTodoLimits(title, description = '') {
  const safeTitle = typeof title === 'string' ? title : '';
  const safeDescription = typeof description === 'string' ? description : '';

  if (!safeTitle.trim()) {
    return 'Title is required.';
  }
  if (safeTitle.length > TITLE_MAX_LENGTH) {
    return `Title must not exceed ${TITLE_MAX_LENGTH} characters.`;
  }
  if (safeDescription.length > DESCRIPTION_MAX_LENGTH) {
    return `Description must not exceed ${DESCRIPTION_MAX_LENGTH} characters.`;
  }
  return '';
}
