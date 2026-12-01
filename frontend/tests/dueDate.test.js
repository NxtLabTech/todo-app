import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import {
  formatDueDate,
  getDueDateStatus,
  sortTodosByDueDate,
} from '../src/utils/dueDate.js';

describe('Todo due dates (#6)', () => {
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

  it('formats valid due dates as "Due: Mon D, YYYY" and handles empty/invalid input', () => {
    assert.equal(formatDueDate('2026-07-15'), 'Due: Jul 15, 2026');
    assert.equal(formatDueDate('2026-07-15T00:00:00Z'), 'Due: Jul 15, 2026');
    assert.equal(formatDueDate(null), '');
    assert.equal(formatDueDate('invalid-date'), '');
  });

  it('classifies overdue, today, upcoming, and completed statuses accurately', () => {
    const ref = new Date(2026, 6, 15, 12, 0, 0); // July 15, 2026
    assert.equal(getDueDateStatus('2026-07-14', false, ref), 'overdue');
    assert.equal(getDueDateStatus('2026-07-15', false, ref), 'today');
    assert.equal(getDueDateStatus('2026-07-16', false, ref), 'upcoming');
    assert.equal(getDueDateStatus('2026-07-14', true, ref), 'completed');
    assert.equal(getDueDateStatus(null, false, ref), 'none');
  });

  it('sorts todos by due date ascending/descending and places undated todos last', () => {
    const items = [
      { id: 'no-date', due_date: null },
      { id: 'later', due_date: '2026-08-01' },
      { id: 'sooner', due_date: '2026-07-10' },
    ];
    assert.deepEqual(
      sortTodosByDueDate(items, 'due_asc').map((t) => t.id),
      ['sooner', 'later', 'no-date']
    );
    assert.deepEqual(
      sortTodosByDueDate(items, 'due_desc').map((t) => t.id),
      ['later', 'sooner', 'no-date']
    );
  });

  it('renders Due Date picker on TodoForm and due date highlights on TodoCard', () => {
    const formHtml = renderToStaticMarkup(React.createElement(TodoForm, { onSubmit: () => {} }));
    assert.match(formHtml, /type="date"/);
    assert.match(formHtml, /Due Date/);

    const overdueHtml = renderToStaticMarkup(
      React.createElement(TodoCard, {
        todo: {
          id: '1',
          title: 'Past due',
          description: 'Desc',
          is_completed: false,
          due_date: '2020-01-01T00:00:00Z',
          created_at: '2020-01-01T00:00:00Z',
        },
        onToggle: () => {},
        onDelete: () => {},
      })
    );
    assert.match(overdueHtml, /Due: Jan 1, 2020/);
    assert.match(overdueHtml, /todo-due-date--overdue/);
    assert.match(overdueHtml, /todo-card--overdue/);

    const noDueHtml = renderToStaticMarkup(
      React.createElement(TodoCard, {
        todo: {
          id: '2',
          title: 'No due',
          is_completed: false,
          due_date: null,
          created_at: '2026-01-01T00:00:00Z',
        },
        onToggle: () => {},
        onDelete: () => {},
      })
    );
    assert.equal(noDueHtml.includes('todo-due-date'), false);
  });
});
