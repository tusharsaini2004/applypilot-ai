import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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

/** Absolute path to the built React client, served in production. */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, '../../client/dist');
const clientIndex = path.join(clientDist, 'index.html');
const hasClientBuild = fs.existsSync(clientIndex);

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

  // 6. Serve the React production build (when present) from the same origin, so
  //    a single process hosts both the SPA and the API. In local development the
  //    client is served by Vite instead, so this block is simply skipped.
  if (hasClientBuild) {
    app.use(
      express.static(clientDist, {
        index: false,
        setHeaders(res, filePath) {
          // Hashed asset filenames are immutable; index.html must never be cached.
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      }),
    );
  }

  // 7. Unknown /api route -> JSON 404 envelope (never the SPA HTML).
  app.use('/api', (req, res) => {
    fail(res, new ApiError('NOT_FOUND', `Route ${req.method} ${req.path} not found.`, 404));
  });

  // 8. SPA fallback: any other GET/HEAD serves the React index.html so
  //    client-side routes (e.g. /dashboard) work on refresh and deep links.
  if (hasClientBuild) {
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(clientIndex);
    });
  }

  // 9. Everything else -> 404 envelope.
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
