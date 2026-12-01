import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';
import {
  EMAIL_EXISTS_MSG,
  INVALID_LOGIN_MSG,
  WEAK_PASSWORD_MSG,
  getLoginErrorMessage,
  getRegisterErrorMessage,
} from '../src/utils/authErrors.js';

describe('Descriptive auth error messages (#3)', () => {
  let viteServer;
  let LoginPage;
  let RegisterPage;

  before(async () => {
    viteServer = await createServer({
      root: path.resolve(import.meta.dirname, '..'),
      server: { middlewareMode: true },
      appType: 'custom',
      optimizeDeps: { noDiscovery: true },
    });
    LoginPage = (await viteServer.ssrLoadModule('/src/pages/LoginPage.jsx')).default;
    RegisterPage = (await viteServer.ssrLoadModule('/src/pages/RegisterPage.jsx')).default;
  });

  after(async () => {
    await viteServer?.close();
  });

  it('returns clear login failure message on 401', () => {
    const err = { response: { status: 401, data: { detail: 'Invalid email or password' } } };
    assert.equal(getLoginErrorMessage(err), INVALID_LOGIN_MSG);
  });

  it('returns descriptive existing-email message on FastAPI 400 detail', () => {
    const err = { response: { status: 400, data: { detail: 'Email already registered' } } };
    assert.equal(getRegisterErrorMessage(err), EMAIL_EXISTS_MSG);
  });

  it('returns descriptive weak-password message when backend reports weak password', () => {
    const err = {
      response: { status: 400, data: { detail: 'Password is too weak (minimum 8 characters)' } },
    };
    assert.equal(getRegisterErrorMessage(err), WEAK_PASSWORD_MSG);
  });

  it('handles edge cases: FastAPI 422 validation array, 500 server error, and network error', () => {
    assert.match(getLoginErrorMessage({ message: 'Network Error' }), /Cannot reach the server/);
    assert.match(getRegisterErrorMessage({ response: { status: 500, data: {} } }), /Server error/);
    const v422 = {
      response: {
        status: 422,
        data: { detail: [{ msg: 'value is not a valid email address' }] },
      },
    };
    assert.equal(getRegisterErrorMessage(v422), 'value is not a valid email address');
    assert.equal(getLoginErrorMessage(null), 'Cannot reach the server. Check your internet connection or try again later.');
  });

  it('renders LoginPage and RegisterPage cleanly in SSR', () => {
    const loginHtml = renderToStaticMarkup(
      React.createElement(MemoryRouter, null, React.createElement(LoginPage))
    );
    const registerHtml = renderToStaticMarkup(
      React.createElement(MemoryRouter, null, React.createElement(RegisterPage))
    );
    assert.match(loginHtml, /Welcome back/);
    assert.match(registerHtml, /Create account/);
  });
});
