import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import {
  getPriorityMeta,
  normalizePriority,
  sortTodosByPriority,
} from '../src/utils/priority.js';

describe('Todo priority levels (#7)', () => {
  let viteServer;
  let TodoForm;
  let TodoCard;

  before(async () => {
    viteServer = await createServer({
      root: path.resolve(import.meta.dirname, '..'),
      server: { middlewareMode: true },
      appType: 'custom',
      optimizeDeps: { noDiscovery: true },
    });
    TodoForm = (await viteServer.ssrLoadModule('/src/components/TodoForm.jsx')).default;
    TodoCard = (await viteServer.ssrLoadModule('/src/components/TodoCard.jsx')).default;
  });

  after(async () => {
    await viteServer?.close();
  });

  it('normalizes valid priorities and falls back to medium for invalid/empty values', () => {
    assert.equal(normalizePriority('HIGH'), 'high');
    assert.equal(normalizePriority(' low '), 'low');
    assert.equal(normalizePriority('unknown'), 'medium');
    assert.equal(normalizePriority(null), 'medium');

    assert.equal(getPriorityMeta('high').badgeClass, 'priority-badge--high');
    assert.equal(getPriorityMeta('medium').badgeClass, 'priority-badge--medium');
    assert.equal(getPriorityMeta('low').badgeClass, 'priority-badge--low');
  });

  it('sorts todos high-to-low by default and supports low-to-high and newest', () => {
    const items = [
      { id: 'low', priority: 'low', created_at: '2026-07-03T00:00:00Z' },
      { id: 'med', priority: null, created_at: '2026-07-02T00:00:00Z' },
      { id: 'high', priority: 'high', created_at: '2026-07-01T00:00:00Z' },
    ];
    assert.deepEqual(
      sortTodosByPriority(items).map((t) => t.id),
      ['high', 'med', 'low']
    );
    assert.deepEqual(
      sortTodosByPriority(items, 'priority_asc').map((t) => t.id),
      ['low', 'med', 'high']
    );
    assert.deepEqual(
      sortTodosByPriority(items, 'newest').map((t) => t.id),
      ['low', 'med', 'high']
    );
    assert.deepEqual(sortTodosByPriority(null), []);
  });

  it('renders priority selector in TodoForm and color-coded badge & edit button in TodoCard', () => {
    const formHtml = renderToStaticMarkup(React.createElement(TodoForm, { onSubmit: () => {} }));
    assert.match(formHtml, /id="todo-priority"/);
    assert.match(formHtml, /option value="medium" selected=""/);
    assert.match(formHtml, /High Priority/);

    const cardHtml = renderToStaticMarkup(
      React.createElement(TodoCard, {
        todo: {
          id: '1',
          title: 'Critical bug',
          description: 'Fix immediately',
          is_completed: false,
          priority: 'high',
          created_at: '2026-07-01T10:00:00Z',
        },
        onToggle: () => {},
        onDelete: () => {},
        onUpdate: () => {},
      })
    );
    assert.match(cardHtml, /priority-badge--high/);
    assert.match(cardHtml, /High/);
    assert.match(cardHtml, /aria-label="Edit todo"/);
  });
});
