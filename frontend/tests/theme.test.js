import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import {
  THEME_STORAGE_KEY,
  applyTheme,
  getInitialTheme,
  saveTheme,
  toggleThemeValue,
} from '../src/utils/theme.js';

function createMemoryStorage(initial = {}) {
  const store = { ...initial };
  return {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
    setItem: (k, v) => {
      store[k] = String(v);
    },
  };
}

describe('Dark mode support (#9)', () => {
  let viteServer;
  let ThemeToggle;

  before(async () => {
    viteServer = await createServer({
      root: path.resolve(import.meta.dirname, '..'),
      server: { middlewareMode: true },
      appType: 'custom',
      optimizeDeps: { noDiscovery: true },
    });
    ThemeToggle = (await viteServer.ssrLoadModule('/src/components/ThemeToggle.jsx')).default;
  });

  after(async () => {
    await viteServer?.close();
  });

  it('respects saved localStorage preference and ignores invalid stored values', () => {
    const darkStorage = createMemoryStorage({ [THEME_STORAGE_KEY]: 'dark' });
    const lightStorage = createMemoryStorage({ [THEME_STORAGE_KEY]: 'light' });
    const invalidStorage = createMemoryStorage({ [THEME_STORAGE_KEY]: 'neon' });
    const darkSys = { matchMedia: () => ({ matches: true }) };
    const lightSys = { matchMedia: () => ({ matches: false }) };

    assert.equal(getInitialTheme(darkStorage, lightSys), 'dark');
    assert.equal(getInitialTheme(lightStorage, darkSys), 'light');
    assert.equal(getInitialTheme(invalidStorage, lightSys), 'light');
    assert.equal(getInitialTheme(invalidStorage, darkSys), 'dark');
  });

  it('follows system preference on first visit and defaults to light when unavailable', () => {
    const emptyStorage = createMemoryStorage();
    assert.equal(
      getInitialTheme(emptyStorage, { matchMedia: () => ({ matches: true }) }),
      'dark'
    );
    assert.equal(
      getInitialTheme(emptyStorage, { matchMedia: () => ({ matches: false }) }),
      'light'
    );
    assert.equal(getInitialTheme(emptyStorage, undefined), 'light');
  });

  it('applies dark-mode class to body, saves preference, and toggles cleanly', () => {
    const classes = new Set();
    const fakeDoc = {
      body: {
        classList: {
          toggle: (name, force) => {
            if (force) classes.add(name);
            else classes.delete(name);
          },
        },
      },
    };
    const storage = createMemoryStorage();

    applyTheme('dark', fakeDoc);
    assert.equal(classes.has('dark-mode'), true);
    saveTheme('dark', storage);
    assert.equal(storage.getItem(THEME_STORAGE_KEY), 'dark');

    const next = toggleThemeValue('dark');
    assert.equal(next, 'light');
    applyTheme(next, fakeDoc);
    assert.equal(classes.has('dark-mode'), false);
  });

  it('renders ThemeToggle button with moon icon and aria-label in light mode', () => {
    const html = renderToStaticMarkup(React.createElement(ThemeToggle));
    assert.match(html, /theme-toggle-btn/);
    assert.match(html, /Switch to dark mode/);
    assert.match(html, /🌙/);
  });
});
