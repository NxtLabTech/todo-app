import axios from 'axios';

const DEFAULT_API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8080';
const WARMUP_TIMEOUT_MS = 5000;

let warmupPromise = null;

export function resetWarmupForTests() {
  warmupPromise = null;
}

export function warmupBackend({
  baseUrl = DEFAULT_API_URL,
  fetcher = (url) => axios.get(url, { timeout: WARMUP_TIMEOUT_MS }),
  force = false,
} = {}) {
  const normalized = typeof baseUrl === 'string' ? baseUrl.trim().replace(/\/+$/, '') : '';
  if (!normalized) {
    return Promise.resolve({ ok: false, skipped: true });
  }

  if (warmupPromise && !force) {
    return warmupPromise;
  }

  const run = Promise.resolve()
    .then(() => fetcher(`${normalized}/health`))
    .then(() => ({ ok: true }))
    .catch(() => ({ ok: false }));

  if (!force) {
    warmupPromise = run;
  }

  return run;
}
