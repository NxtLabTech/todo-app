import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

describe('Password visibility toggle (#11)', () => {
  let viteServer;
  let PasswordInput;
  let LoginPage;
  let RegisterPage;

  before(async () => {
    viteServer = await createServer({
      root: path.resolve(import.meta.dirname, '..'),
      server: { middlewareMode: true },
      appType: 'custom',
      optimizeDeps: { noDiscovery: true },
    });
    PasswordInput = (await viteServer.ssrLoadModule('/src/components/PasswordInput.jsx')).default;
    LoginPage = (await viteServer.ssrLoadModule('/src/pages/LoginPage.jsx')).default;
    RegisterPage = (await viteServer.ssrLoadModule('/src/pages/RegisterPage.jsx')).default;
  });

  after(async () => {
    await viteServer?.close();
  });

  it('defaults PasswordInput to type="password" and renders type="text" when shown', () => {
    const hiddenHtml = renderToStaticMarkup(
      React.createElement(PasswordInput, {
        id: 'pw',
        value: 'Secret123!',
        onChange: () => {},
      })
    );
    assert.match(hiddenHtml, /type="password"/);
    assert.match(hiddenHtml, /aria-label="Show password"/);

    const shownHtml = renderToStaticMarkup(
      React.createElement(PasswordInput, {
        id: 'pw',
        value: 'Secret123!',
        onChange: () => {},
        initialShow: true,
        hasError: true,
        disabled: true,
      })
    );
    assert.match(shownHtml, /type="text"/);
    assert.match(shownHtml, /aria-label="Hide password"/);
    assert.match(shownHtml, /field-input--err/);
    assert.match(shownHtml, /disabled=""/);
  });

  it('renders eye toggle button on LoginPage and both password fields on RegisterPage', () => {
    const loginHtml = renderToStaticMarkup(
      React.createElement(MemoryRouter, null, React.createElement(LoginPage))
    );
    const loginMatches = loginHtml.match(/aria-label="Show password"/g) || [];
    assert.equal(loginMatches.length, 1);

    const registerHtml = renderToStaticMarkup(
      React.createElement(MemoryRouter, null, React.createElement(RegisterPage))
    );
    const registerMatches = registerHtml.match(/aria-label="Show password"/g) || [];
    assert.equal(registerMatches.length, 2);
  });
});
