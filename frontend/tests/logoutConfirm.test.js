import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

describe('Logout confirmation dialog (#8)', () => {
  let viteServer;
  let LogoutConfirmModal;

  before(async () => {
    viteServer = await createServer({
      root: path.resolve(import.meta.dirname, '..'),
      server: { middlewareMode: true },
      appType: 'custom',
      optimizeDeps: { noDiscovery: true },
    });
    LogoutConfirmModal = (
      await viteServer.ssrLoadModule('/src/components/LogoutConfirmModal.jsx')
    ).default;
  });

  after(async () => {
    await viteServer?.close();
  });

  it('renders nothing when closed', () => {
    const html = renderToStaticMarkup(
      React.createElement(LogoutConfirmModal, {
        isOpen: false,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    assert.equal(html, '');
  });

  it('renders confirmation prompt with Yes, Logout and Cancel buttons when open', () => {
    const html = renderToStaticMarkup(
      React.createElement(LogoutConfirmModal, {
        isOpen: true,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    assert.match(html, /role="dialog"/);
    assert.match(html, /Are you sure you want to logout\?/);
    assert.match(html, /Yes, Logout/);
    assert.match(html, /Cancel/);
  });

  it('disables buttons and displays loading label while logging out', () => {
    const html = renderToStaticMarkup(
      React.createElement(LogoutConfirmModal, {
        isOpen: true,
        loading: true,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    assert.match(html, /Logging out…/);
    assert.match(html, /disabled=""/);
  });
});
