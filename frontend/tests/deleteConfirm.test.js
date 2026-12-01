import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

describe('Delete todo confirmation modal (#1)', () => {
  let viteServer;
  let ConfirmModal;
  let TodoCard;

  before(async () => {
    viteServer = await createServer({
      root: path.resolve(import.meta.dirname, '..'),
      server: { middlewareMode: true },
      appType: 'custom',
      optimizeDeps: { noDiscovery: true },
    });
    ConfirmModal = (await viteServer.ssrLoadModule('/src/components/ConfirmModal.jsx')).default;
    TodoCard = (await viteServer.ssrLoadModule('/src/components/TodoCard.jsx')).default;
  });

  after(async () => {
    await viteServer?.close();
  });

  it('renders nothing when isOpen is false', () => {
    const html = renderToStaticMarkup(
      React.createElement(ConfirmModal, {
        isOpen: false,
        message: 'Are you sure you want to delete this todo?',
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    assert.equal(html, '');
  });

  it('renders confirmation message and Yes, Delete / Cancel buttons when isOpen is true', () => {
    const html = renderToStaticMarkup(
      React.createElement(ConfirmModal, {
        isOpen: true,
        title: 'Delete Todo',
        message: 'Are you sure you want to delete this todo?',
        itemName: 'Buy groceries',
        confirmLabel: 'Yes, Delete',
        cancelLabel: 'Cancel',
        onConfirm: () => {},
        onCancel: () => {},
      })
    );

    assert.match(html, /role="dialog"/);
    assert.match(html, /aria-modal="true"/);
    assert.match(html, /Are you sure you want to delete this todo\?/);
    assert.match(html, /Yes, Delete/);
    assert.match(html, /Cancel/);
    assert.match(html, /modal-btn--danger/);
    assert.match(html, /modal-btn--cancel/);
  });

  it('disables both buttons while deletion is loading', () => {
    const html = renderToStaticMarkup(
      React.createElement(ConfirmModal, {
        isOpen: true,
        message: 'Are you sure you want to delete this todo?',
        confirmLabel: 'Deleting…',
        cancelLabel: 'Cancel',
        loading: true,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );

    const disabledMatches = html.match(/disabled=""/g) || [];
    assert.equal(disabledMatches.length, 2);
  });

  it('TodoCard does not use window.confirm and renders without open modal by default', async () => {
    const cardPath = path.resolve(import.meta.dirname, '../src/components/TodoCard.jsx');
    const source = await fs.readFile(cardPath, 'utf8');
    assert.equal(source.includes('window.confirm'), false);

    const html = renderToStaticMarkup(
      React.createElement(TodoCard, {
        todo: {
          id: '1',
          title: 'Write tests',
          description: 'Cover edge cases',
          is_completed: false,
          created_at: '2026-07-15T10:00:00Z',
        },
        onToggle: () => {},
        onDelete: () => {},
      })
    );

    assert.match(html, /Write tests/);
    assert.equal(html.includes('Are you sure you want to delete this todo?'), false);
  });
});
