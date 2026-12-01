import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

describe('Empty todo state (#2)', () => {
  let viteServer;
  let EmptyState;
  let TodoPage;

  before(async () => {
    viteServer = await createServer({
      root: path.resolve(import.meta.dirname, '..'),
      server: { middlewareMode: true },
      appType: 'custom',
      optimizeDeps: { noDiscovery: true },
    });
    EmptyState = (await viteServer.ssrLoadModule('/src/components/EmptyState.jsx')).default;
    TodoPage = (await viteServer.ssrLoadModule('/src/pages/TodoPage.jsx')).default;
  });

  after(async () => {
    await viteServer?.close();
  });

  it('renders the default empty state icon, message, and guidance', () => {
    const html = renderToStaticMarkup(React.createElement(EmptyState));
    assert.match(html, /role="status"/);
    assert.match(html, /📋/);
    assert.match(html, /You have no todos yet!/);
    assert.match(html, /Click &#x27;\+ Add Todo&#x27; to get started/);
  });

  it('omits subMessage when passed empty string', () => {
    const html = renderToStaticMarkup(
      React.createElement(EmptyState, {
        icon: '✓',
        message: 'Nothing to show',
        subMessage: '',
      })
    );
    assert.match(html, /Nothing to show/);
    assert.equal(html.includes('empty-hint'), false);
  });

  it('TodoPage renders cleanly in SSR without crashing when localStorage is unavailable', () => {
    globalThis.localStorage = {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    };
    const html = renderToStaticMarkup(
      React.createElement(MemoryRouter, null, React.createElement(TodoPage))
    );
    assert.match(html, /My Todo List/);
  });
});
