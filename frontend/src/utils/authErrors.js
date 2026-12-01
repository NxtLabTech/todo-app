export const INVALID_LOGIN_MSG =
  'Invalid email or password. Please check and try again.';

export const EMAIL_EXISTS_MSG =
  'An account with this email already exists. Please login instead.';

export const WEAK_PASSWORD_MSG =
  'Password must be at least 8 characters and include uppercase, lowercase, number and special character.';

const NETWORK_ERROR_MSG =
  'Cannot reach the server. Check your internet connection or try again later.';

function extractDetail(data) {
  if (!data) return '';
  if (typeof data.detail === 'string') return data.detail;
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((item) => item?.msg || '')
      .filter(Boolean)
      .join(', ');
  }
  return data.message || data.errors?.email || data.errors?.username || '';
}

export function getLoginErrorMessage(err) {
  if (!err?.response || err?.message === 'Network Error') {
    return NETWORK_ERROR_MSG;
  }

  const status = err.response.status;
  const detail = extractDetail(err.response.data);
  const lower = detail.toLowerCase();

  if (status === 401 || (status === 400 && lower.includes('invalid'))) {
    return INVALID_LOGIN_MSG;
  }
  if (status === 422) {
    return detail || INVALID_LOGIN_MSG;
  }
  if (status >= 500) {
    return 'Server error occurred while signing in. Please try again shortly.';
  }
  return detail || INVALID_LOGIN_MSG;
}

export function getRegisterErrorMessage(err) {
  if (!err?.response || err?.message === 'Network Error') {
    return NETWORK_ERROR_MSG;
  }

  const status = err.response.status;
  const detail = extractDetail(err.response.data);
  const lower = detail.toLowerCase();

  if (
    status === 409 ||
    lower.includes('already registered') ||
    lower.includes('already been registered') ||
    lower.includes('already exists')
  ) {
    return EMAIL_EXISTS_MSG;
  }
  if (lower.includes('password') && (lower.includes('weak') || lower.includes('least') || lower.includes('character'))) {
    return WEAK_PASSWORD_MSG;
  }
  if (status >= 500) {
    return 'Server error occurred during registration. Please try again shortly.';
  }
  return detail || 'Registration failed. Please check your details and try again.';
}
