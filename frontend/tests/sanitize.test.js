import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { stripHtmlTags } from '../src/utils/sanitize.js';

describe('XSS input sanitization (#13)', () => {
  let viteServer;
  let TodoCard;

  before(async () => {
    viteServer = await createServer({
      root: path.resolve(import.meta.dirname, '..'),
      server: { middlewareMode: true },
      appType: 'custom',
      optimizeDeps: { noDiscovery: true },
    });
    TodoCard = (await viteServer.ssrLoadModule('/src/components/TodoCard.jsx')).default;
  });

  after(async () => {
    await viteServer?.close();
  });

  it('strips HTML tags from strings and handles null/empty/non-string inputs', () => {
    assert.equal(stripHtmlTags("<script>alert('hacked')</script>Buy milk"), "alert('hacked')Buy milk");
    assert.equal(stripHtmlTags('<b>Hello</b> <i>World</i>'), 'Hello World');
    assert.equal(stripHtmlTags('<img src=x onerror=alert(1)>'), '');
    assert.equal(stripHtmlTags(null), '');
    assert.equal(stripHtmlTags(undefined), '');
  });

  it('renders legacy todos with HTML tags safely as plain text without script tags', () => {
    const html = renderToStaticMarkup(
      React.createElement(TodoCard, {
        todo: {
          id: 'legacy-1',
          title: "<script>alert('xss')</script>Safe Title",
          description: '<img src=x onerror=alert(1)>Check notes',
          is_completed: false,
          created_at: '2026-07-01T10:00:00Z',
        },
        onToggle: () => {},
        onDelete: () => {},
      })
    );
    assert.equal(html.includes('<script>'), false);
    assert.equal(html.includes('<img'), false);
    assert.match(html, /Safe Title/);
    assert.match(html, /Check notes/);
  });
});
