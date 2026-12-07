import { badRequest } from './errors.js';

/** Send a success envelope: `{ ok: true, data }`. */
export function ok(res, data, status = 200) {
  return res.status(status).json({ ok: true, data });
}

/** Send an error envelope: `{ ok: false, error: { code, message } }`. */
export function fail(res, error) {
  const status = error?.status || 500;
  const code = error?.code || 'INTERNAL_ERROR';
  const message = error?.message || 'Something went wrong.';
  return res.status(status).json({ ok: false, error: { code, message } });
}

/** Wrap an async route handler so thrown/rejected errors reach the error handler. */
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

/**
 * Validate that a field is a non-empty string and return it trimmed.
 * Throws an ApiError(400) otherwise.
 */
export function requireString(value, field, { max = 20000 } = {}) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw badRequest(`"${field}" is required.`, 'MISSING_FIELD');
  }
  const trimmed = value.trim();
  if (trimmed.length > max) {
    throw badRequest(
      `"${field}" is too long (max ${max} characters).`,
      'FIELD_TOO_LONG',
    );
  }
  return trimmed;
}

/**
 * Validate an optional string field. Returns `fallback` when absent/empty.
 * Throws an ApiError(400) when present but not a string / too long.
 */
export function optionalString(value, field, { max = 20000, fallback = '' } = {}) {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'string') {
    throw badRequest(`"${field}" must be a string.`, 'INVALID_FIELD');
  }
  const trimmed = value.trim();
  if (trimmed.length > max) {
    throw badRequest(
      `"${field}" is too long (max ${max} characters).`,
      'FIELD_TOO_LONG',
    );
  }
  return trimmed || fallback;
}
