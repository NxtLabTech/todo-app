export const THEME_STORAGE_KEY = 'theme';

export function getInitialTheme(storage = globalThis.localStorage, win = globalThis.window) {
  try {
    const saved = storage?.getItem?.(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // ignore storage access errors
  }

  try {
    if (win?.matchMedia?.('(prefers-color-scheme: dark)')?.matches) {
      return 'dark';
    }
  } catch {
    // ignore matchMedia errors
  }

  return 'light';
}

export function applyTheme(theme, doc = globalThis.document) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  if (doc?.body?.classList) {
    doc.body.classList.toggle('dark-mode', normalized === 'dark');
  }
  return normalized;
}

export function saveTheme(theme, storage = globalThis.localStorage) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  try {
    storage?.setItem?.(THEME_STORAGE_KEY, normalized);
  } catch {
    // ignore storage write errors
  }
  return normalized;
}

export function toggleThemeValue(currentTheme) {
  return currentTheme === 'dark' ? 'light' : 'dark';
}
