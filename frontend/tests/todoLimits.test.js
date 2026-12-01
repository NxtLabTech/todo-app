import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import {
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  getCharLimitStatus,
  validateTodoLimits,
} from '../src/utils/todoLimits.js';

describe('Todo character limits (#4)', () => {
  let viteServer;
  let TodoForm;

  before(async () => {
    viteServer = await createServer({
      root: path.resolve(import.meta.dirname, '..'),
      server: { middlewareMode: true },
      appType: 'custom',
      optimizeDeps: { noDiscovery: true },
    });
    TodoForm = (await viteServer.ssrLoadModule('/src/components/TodoForm.jsx')).default;
  });

  after(async () => {
    await viteServer?.close();
  });

  it('tracks normal, 80% warning, and exceeded states for title and description', () => {
    const normal = getCharLimitStatus('a'.repeat(45), TITLE_MAX_LENGTH);
    assert.equal(normal.label, '45/100 characters');
    assert.equal(normal.isWarning, false);
    assert.equal(normal.isExceeded, false);
    assert.equal(normal.statusClass, '');

    const warnTitle = getCharLimitStatus('a'.repeat(80), TITLE_MAX_LENGTH);
    assert.equal(warnTitle.isWarning, true);
    assert.equal(warnTitle.isExceeded, false);
    assert.equal(warnTitle.statusClass, 'char-counter--warn');

    const warnDesc = getCharLimitStatus('b'.repeat(400), DESCRIPTION_MAX_LENGTH);
    assert.equal(warnDesc.label, '400/500 characters');
    assert.equal(warnDesc.isWarning, true);
    assert.equal(warnDesc.statusClass, 'char-counter--warn');

    const exceededTitle = getCharLimitStatus('a'.repeat(101), TITLE_MAX_LENGTH);
    assert.equal(exceededTitle.isWarning, false);
    assert.equal(exceededTitle.isExceeded, true);
    assert.equal(exceededTitle.statusClass, 'char-counter--error');
  });

  it('validates empty, valid, and over-limit inputs', () => {
    assert.equal(validateTodoLimits('   ', ''), 'Title is required.');
    assert.equal(validateTodoLimits('a'.repeat(100), 'b'.repeat(500)), '');
    assert.match(validateTodoLimits('a'.repeat(101), ''), /Title must not exceed 100/);
    assert.match(validateTodoLimits('Valid', 'b'.repeat(501)), /Description must not exceed 500/);
  });

  it('renders character counters on TodoForm', () => {
    const html = renderToStaticMarkup(React.createElement(TodoForm, { onSubmit: () => {} }));
    assert.match(html, /0\/100 characters/);
    assert.match(html, /0\/500 characters/);
  });
});
