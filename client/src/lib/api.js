/**
 * Tiny fetch wrapper around the ApplyPilot AI backend.
 * Unwraps the `{ ok, data }` / `{ ok, error }` envelope and throws an Error
 * (with `.code` and `.status`) on failure so pages can render an ERROR state.
 *
 * API base URL:
 * - In production the React build is served by the Express backend on the same
 *   origin, so requests use a relative URL (empty base → same origin).
 * - In local development it falls back to the dev API port.
 * An explicit `VITE_API_URL` always wins (for split frontend/backend hosting).
 */
const configuredBaseUrl = import.meta.env.VITE_API_URL;
const BASE_URL = (
  configuredBaseUrl ?? (import.meta.env.PROD ? '' : 'http://localhost:8788')
).replace(/\/$/, '');

/**
 * Client-side request timeout. Sits just above the server's own request timeout
 * (~60s) so a structured server error wins the race, while still guaranteeing
 * the UI can never hang forever on a stuck connection.
 */
const REQUEST_TIMEOUT_MS = 75_000;

async function request(path, { method = 'GET', body, signal } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    const timedOut = err?.name === 'AbortError';
    const error = new Error(
      timedOut
        ? 'The request timed out. The AI may be busy — please try again.'
        : 'Could not reach the API' + (BASE_URL ? '. Make sure the backend is running on ' + BASE_URL + '.' : '.'),
    );
    error.code = timedOut ? 'TIMEOUT' : 'NETWORK_ERROR';
    throw error;
  } finally {
    clearTimeout(timer);
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    /* Non-JSON response */
  }

  if (!res.ok || !json?.ok) {
    const error = new Error(json?.error?.message || `Request failed (${res.status}).`);
    error.code = json?.error?.code || 'REQUEST_FAILED';
    error.status = res.status;
    throw error;
  }

  return json.data;
}

export const api = {
  baseUrl: BASE_URL,
  health: () => request('/api/health'),
  analyze: (resume) => request('/api/analyze', { method: 'POST', body: { resume } }),
  match: (resume, jobDescription) =>
    request('/api/match', { method: 'POST', body: { resume, jobDescription } }),
  coverLetter: (payload) =>
    request('/api/cover-letter', { method: 'POST', body: payload }),
  interview: (role, level) =>
    request('/api/interview', { method: 'POST', body: { role, level } }),
};
