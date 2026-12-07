/**
 * Sets a conservative set of security response headers on every response.
 *
 * Hand-rolled instead of pulling in `helmet`, to keep the dependency footprint
 * tiny. This is a JSON API, so the policy is intentionally strict: nothing
 * should ever be framed, scripted or embedded from these responses.
 */
export function securityHeaders(_req, res, next) {
  // Don't let browsers MIME-sniff responses away from application/json.
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // This API must never be framed (clickjacking defence).
  res.setHeader('X-Frame-Options', 'DENY');
  // Don't leak the app URL via the Referer header.
  res.setHeader('Referrer-Policy', 'no-referrer');
  // Legacy XSS filter — explicitly disabled; CSP is the modern control.
  res.setHeader('X-XSS-Protection', '0');
  // Lock down powerful browser features this API has no use for.
  res.setHeader(
    'Permissions-Policy',
    'geolocation=(), microphone=(), camera=(), browsing-topics=()',
  );
  // Isolate the browsing context and be explicit about cross-origin reads
  // (the frontend is hosted on a different origin in production).
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  // Only ever sent over HTTPS in practice — browsers ignore it on plain HTTP.
  res.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains');
  // A JSON API never needs to load sub-resources or be framed.
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  );
  next();
}
