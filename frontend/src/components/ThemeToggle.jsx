import { useState, useEffect } from 'react';
import {
  applyTheme,
  getInitialTheme,
  saveTheme,
  toggleThemeValue,
} from '../utils/theme';

export default function ThemeToggle({ className = '' }) {
  const [theme, setTheme] = useState(() => getInitialTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const handleToggle = () => {
    const next = toggleThemeValue(theme);
    setTheme(next);
    saveTheme(next);
    applyTheme(next);
  };

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className={`theme-toggle-btn ${className}`.trim()}
      onClick={handleToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? '☀️' : '🌙'}
    </button>
  );
}
