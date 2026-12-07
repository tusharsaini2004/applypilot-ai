import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

/**
 * Sets a conservative set of security response headers on every response.
 *
 * Hand-rolled instead of pulling in `helmet`, to keep the dependency footprint
 * tiny. The Content-Security-Policy is path-aware: JSON API responses stay
 * locked down to `default-src 'none'`, while requests that serve the React
 * single-page app (HTML document + its static assets) get a policy that still
 * allows the app's own scripts/styles/fonts.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_INDEX = path.resolve(__dirname, '../../../client/dist/index.html');

/**
 * Collect `sha256-...` CSP hashes for the inline `<script>` blocks in the built
 * index.html (e.g. the pre-paint theme script). Vite leaves inline scripts
 * untouched, so hashing them lets us keep `script-src` free of 'unsafe-inline'.
 */
function collectInlineScriptHashes(indexHtmlPath) {
  try {
    const html = fs.readFileSync(indexHtmlPath, 'utf8');
    const hashes = [];
    const re = /<script(?![^>]*\ssrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi;
    let match;
    while ((match = re.exec(html)) !== null) {
      const code = match[1];
      if (!code.trim()) continue;
      const digest = crypto.createHash('sha256').update(code, 'utf8').digest('base64');
      hashes.push(`'sha256-${digest}'`);
    }
    return hashes;
  } catch {
    // No client build present (e.g. local API-only dev) — caller falls back.
    return [];
  }
}

const INLINE_SCRIPT_HASHES = collectInlineScriptHashes(CLIENT_INDEX);

/** Strict policy for JSON API responses: nothing may be loaded or framed. */
const API_CSP =
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";

/** Policy for the SPA document and its same-origin static assets. */
function appCsp() {
  const scriptSrc = INLINE_SCRIPT_HASHES.length
    ? `'self' ${INLINE_SCRIPT_HASHES.join(' ')}`
    : "'self' 'unsafe-inline'";
  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    "connect-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

export function securityHeaders(req, res, next) {
  // Don't let browsers MIME-sniff responses away from their declared type.
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // Nothing here should ever be framed (clickjacking defence).
  res.setHeader('X-Frame-Options', 'DENY');
  // Don't leak the app URL via the Referer header.
  res.setHeader('Referrer-Policy', 'no-referrer');
  // Legacy XSS filter — explicitly disabled; CSP is the modern control.
  res.setHeader('X-XSS-Protection', '0');
  // Lock down powerful browser features this app has no use for.
  res.setHeader(
    'Permissions-Policy',
    'geolocation=(), microphone=(), camera=(), browsing-topics=()',
  );
  // Isolate the browsing context.
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  // Only ever sent over HTTPS in practice — browsers ignore it on plain HTTP.
  res.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains');

  // API responses must remain locked down; the SPA document needs a looser
  // policy so its own bundle and fonts can load.
  const isApi = req.path === '/api' || req.path.startsWith('/api/');
  res.setHeader('Content-Security-Policy', isApi ? API_CSP : appCsp());

  next();
}
