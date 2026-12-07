import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import api from './routes/index.js';
import { fail } from './lib/http.js';
import { ApiError, payloadTooLarge } from './lib/errors.js';
import { securityHeaders } from './lib/securityHeaders.js';
import { createRateLimiter } from './lib/rateLimit.js';

/** AI routes call a paid upstream (Groq), so they get a stricter limit. */
const AI_PATHS = ['/api/analyze', '/api/match', '/api/cover-letter', '/api/interview'];

/**
 * Build the Express app. Kept separate from index.js so it can be imported by
 * tests or other entry points without opening a port.
 */
export function createApp() {
  const app = express();

  // Only trust proxy headers when explicitly enabled (see config.trustProxy).
  app.set('trust proxy', config.trustProxy);
  app.disable('x-powered-by');

  // 1. Security headers on every response.
  app.use(securityHeaders);

  // 2. Per-request timeout — abort and answer 503 if a handler hangs
  //    (e.g. a slow upstream) rather than holding the socket open forever.
  app.use((req, res, next) => {
    res.setTimeout(config.requestTimeoutMs, () => {
      if (!res.headersSent) {
        fail(
          res,
          new ApiError('REQUEST_TIMEOUT', 'The request took too long and timed out.', 503),
        );
      }
    });
    next();
  });

  // 3. CORS — only the configured frontend origin may call this API.
  app.use(cors({ origin: config.clientOrigin }));

  // 4. Rate limiting runs before body parsing so floods are rejected cheaply.
  app.use(
    '/api',
    createRateLimiter({
      windowMs: config.rateLimitWindowMs,
      max: config.rateLimitMax,
    }),
  );
  app.use(
    AI_PATHS,
    createRateLimiter({
      windowMs: config.rateLimitWindowMs,
      max: config.aiRateLimitMax,
      message: 'Too many AI requests. Please wait a moment and try again.',
    }),
  );

  // 5. Body parser with a hard size cap (1 MB by default).
  app.use(express.json({ limit: config.maxBodyBytes }));

  // All API routes live under /api.
  app.use('/api', api);

  // Unknown route -> 404 envelope.
  app.use((req, res) => {
    fail(res, new ApiError('NOT_FOUND', `Route ${req.method} ${req.path} not found.`, 404));
  });

  // Central error handler -> consistent error envelope.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.too.large') {
      return fail(res, payloadTooLarge('Request body is too large (max 1 MB).'));
    }
    if (err instanceof SyntaxError && 'body' in err) {
      return fail(res, new ApiError('INVALID_JSON', 'Request body is not valid JSON.', 400));
    }
    if (err instanceof ApiError) {
      return fail(res, err);
    }
    console.error('[server] Unhandled error:', err);
    return fail(res, new ApiError('INTERNAL_ERROR', 'Something went wrong on the server.', 500));
  });

  return app;
}
