import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { filterTodos, getTodoFilterCounts } from '../src/utils/todoFilters.js';

const sampleTodos = [
  { id: '1', title: 'Buy Milk', description: 'Whole milk from store', is_completed: false },
  { id: '2', title: 'Read Book', description: 'Clean Code chapter 3', is_completed: true },
  { id: '3', title: 'Walk Dog', description: null, is_completed: false },
];

describe('Search and filter functionality (#5)', () => {
  let viteServer;
  let TodoFilterBar;

  before(async () => {
    viteServer = await createServer({
      root: path.resolve(import.meta.dirname, '..'),
      server: { middlewareMode: true },
      appType: 'custom',
      optimizeDeps: { noDiscovery: true },
    });
    TodoFilterBar = (await viteServer.ssrLoadModule('/src/components/TodoFilterBar.jsx')).default;
  });

  after(async () => {
    await viteServer?.close();
  });

  it('computes accurate counts for All, Pending, and Completed', () => {
    assert.deepEqual(getTodoFilterCounts(sampleTodos), { all: 3, pending: 2, completed: 1 });
    assert.deepEqual(getTodoFilterCounts(null), { all: 0, pending: 0, completed: 0 });
  });

  it('filters by status and searches case-insensitively across title and description', () => {
    assert.equal(filterTodos(sampleTodos, '', 'all').length, 3);
    assert.equal(filterTodos(sampleTodos, '', 'pending').length, 2);
    assert.deepEqual(
      filterTodos(sampleTodos, '', 'completed').map((t) => t.id),
      ['2']
    );
    assert.deepEqual(
      filterTodos(sampleTodos, '  milk ', 'all').map((t) => t.id),
      ['1']
    );
    assert.deepEqual(
      filterTodos(sampleTodos, 'clean code', 'completed').map((t) => t.id),
      ['2']
    );
  });

  it('returns empty array when no todos match (edge case including null description)', () => {
    assert.deepEqual(filterTodos(sampleTodos, 'nonexistent', 'all'), []);
    assert.deepEqual(filterTodos(sampleTodos, 'milk', 'completed'), []);
    assert.deepEqual(filterTodos([], 'anything', 'all'), []);
  });

  it('renders TodoFilterBar with counts and active filter state', () => {
    const html = renderToStaticMarkup(
      React.createElement(TodoFilterBar, {
        searchTerm: 'milk',
        onSearchChange: () => {},
        filter: 'pending',
        onFilterChange: () => {},
        counts: { all: 10, pending: 7, completed: 3 },
      })
    );
    assert.match(html, /All \(10\)/);
    assert.match(html, /Pending \(7\)/);
    assert.match(html, /Completed \(3\)/);
    assert.match(html, /filter-btn--active/);
    assert.match(html, /aria-label="Clear search"/);
  });
});
