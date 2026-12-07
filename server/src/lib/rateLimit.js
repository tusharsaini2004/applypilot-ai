import { ApiError } from './errors.js';
import { fail } from './http.js';

/**
 * Minimal, dependency-free, in-memory, fixed-window rate limiter.
 *
 * Good enough for a single-instance deployment (or one limit *per instance*
 * behind a load balancer). Keys are per client IP. No external packages are
 * used, keeping the server footprint tiny.
 *
 * Emits the standard `RateLimit-*` headers and returns a 429 with the app's
 * error envelope when the limit is exceeded.
 */
export function createRateLimiter({
  windowMs = 60_000,
  max = 60,
  message = 'Too many requests. Please slow down and try again shortly.',
} = {}) {
  /** @type {Map<string, { count: number, resetAt: number }>} */
  const hits = new Map();

  // Periodically drop expired buckets so the map can never grow unbounded.
  const sweep = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, windowMs);
  sweep.unref?.();

  return function rateLimiter(req, res, next) {
    const now = Date.now();
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    let entry = hits.get(ip);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(ip, entry);
    }

    entry.count += 1;
    const remaining = Math.max(0, max - entry.count);
    const resetSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

    res.setHeader('RateLimit-Limit', String(max));
    res.setHeader('RateLimit-Remaining', String(remaining));
    res.setHeader('RateLimit-Reset', String(resetSeconds));

    if (entry.count > max) {
      res.setHeader('Retry-After', String(resetSeconds));
      return fail(res, new ApiError('RATE_LIMITED', message, 429));
    }
    return next();
  };
}
