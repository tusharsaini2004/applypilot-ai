import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load `server/.env` relative to this file so the server works no matter which
// directory it is started from (e.g. `npm start` from the repo root). Real
// environment variables (Replit Secrets, host env) always take precedence —
// dotenv never overwrites an existing variable.
dotenv.config({ path: path.resolve(__dirname, '../.env') });

/**
 * Values that mean "the user has not actually set a key yet".
 * Any of these (or an empty string) is treated as "not configured".
 */
const PLACEHOLDER_KEYS = new Set([
  '',
  'gsk_your_real_key_here',
  'your_groq_api_key',
  'changeme',
]);

const rawKey = (process.env.GROQ_API_KEY || '').trim();

export const config = {
  /** Port the Express server listens on. */
  port: Number(process.env.PORT) || 8788,

  /** Frontend origin allowed by CORS. */
  clientOrigin: (process.env.CLIENT_ORIGIN || 'http://localhost:5174').trim(),

  /** Groq API key (server-side only). */
  groqApiKey: rawKey,

  /** Preferred Groq model. */
  groqModel: (process.env.GROQ_MODEL || 'openai/gpt-oss-120b').trim(),

  /**
   * Model used automatically if the preferred model is unavailable on the
   * account (Groq rotates its model catalog frequently).
   */
  fallbackModel: 'openai/gpt-oss-120b',

  /** Max request body size accepted by the JSON parser. */
  maxBodyBytes: '1mb',

  /** Max characters allowed for any single text field (resume, JD, ...). */
  maxTextLength: 20000,

  /**
   * Trust the `X-Forwarded-For` header (needed for correct client IPs /
   * rate limiting when running behind a reverse proxy or PaaS). Off by
   * default so a direct client can't spoof its IP.
   */
  trustProxy: (process.env.TRUST_PROXY || '').trim().toLowerCase() === 'true',

  /** Rate-limit window length in milliseconds. */
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,

  /** Max requests per window per IP across the whole API. */
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 120,

  /** Max AI requests per window per IP (stricter — each one calls Groq). */
  aiRateLimitMax: Number(process.env.AI_RATE_LIMIT_MAX) || 20,

  /** Max time a single Groq call may take before it is aborted (ms). */
  aiTimeoutMs: Number(process.env.AI_TIMEOUT_MS) || 25_000,

  /** Max time a whole HTTP request may take before the server gives up (ms). */
  requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS) || 60_000,
};

/** True only when a real (non-placeholder) Groq key is present. */
export function isGroqConfigured() {
  return rawKey.length > 0 && !PLACEHOLDER_KEYS.has(rawKey);
}
