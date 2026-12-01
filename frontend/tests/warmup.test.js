import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { warmupBackend, resetWarmupForTests } from '../src/utils/warmup.js';

describe('Backend warmup ping (#12)', () => {
  beforeEach(() => {
    resetWarmupForTests();
  });

  it('pings /health once with normalized URL and deduplicates concurrent/repeat calls', async () => {
    const calledUrls = [];
    const fetcher = async (url) => {
      calledUrls.push(url);
      return { status: 200, data: { status: 'healthy' } };
    };

    const first = await warmupBackend({ baseUrl: 'https://api.example.com/', fetcher });
    const second = await warmupBackend({ baseUrl: 'https://api.example.com/', fetcher });

    assert.deepEqual(first, { ok: true });
    assert.deepEqual(second, { ok: true });
    assert.deepEqual(calledUrls, ['https://api.example.com/health']);
  });

  it('handles network failures and empty baseUrl gracefully without throwing', async () => {
    const skipped = await warmupBackend({
      baseUrl: '   ',
      fetcher: async () => {
        throw new Error('Should not be called');
      },
    });
    assert.deepEqual(skipped, { ok: false, skipped: true });

    const failed = await warmupBackend({
      baseUrl: 'https://api.example.com',
      fetcher: async () => {
        throw new Error('Network Error');
      },
      force: true,
    });
    assert.deepEqual(failed, { ok: false });
  });
});
