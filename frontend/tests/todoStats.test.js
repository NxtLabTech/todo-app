import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { computeTodoStats } from '../src/utils/todoStats.js';

describe('Todo completion statistics (#10)', () => {
  let viteServer;
  let TodoStats;

  before(async () => {
    viteServer = await createServer({
      root: path.resolve(import.meta.dirname, '..'),
      server: { middlewareMode: true },
      appType: 'custom',
      optimizeDeps: { noDiscovery: true },
    });
    TodoStats = (await viteServer.ssrLoadModule('/src/components/TodoStats.jsx')).default;
  });

  after(async () => {
    await viteServer?.close();
  });

  it('computes total, completed, pending, and rounded percentage for mixed todos', () => {
    const todos = [
      { id: '1', is_completed: true },
      { id: '2', is_completed: true },
      { id: '3', is_completed: true },
      ...Array.from({ length: 7 }, (_, i) => ({
        id: String(i + 4),
        is_completed: false,
      })),
    ];
    assert.deepEqual(computeTodoStats(todos), {
      total: 10,
      completed: 3,
      pending: 7,
      percentage: 30,
    });
  });

  it('handles empty and non-array inputs safely without dividing by zero', () => {
    assert.deepEqual(computeTodoStats([]), {
      total: 0,
      completed: 0,
      pending: 0,
      percentage: 0,
    });
    assert.deepEqual(computeTodoStats(null), {
      total: 0,
      completed: 0,
      pending: 0,
      percentage: 0,
    });
  });

  it('renders 3 stat cards and progress bar with completion percentage', () => {
    const html = renderToStaticMarkup(
      React.createElement(TodoStats, {
        todos: [
          { id: '1', is_completed: true },
          { id: '2', is_completed: false },
        ],
      })
    );
    assert.match(html, /Total Todos/);
    assert.match(html, /Completed ✅/);
    assert.match(html, /Pending ⏳/);
    assert.match(html, /50% Complete/);
    assert.match(html, /role="progressbar"/);
    assert.match(html, /aria-valuenow="50"/);
  });
});
