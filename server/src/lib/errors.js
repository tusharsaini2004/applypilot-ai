/**
 * A small, typed API error. Anything thrown that is an instance of ApiError
 * is turned into the standard `{ ok:false, error:{ code, message } }` envelope
 * by the error handler in app.js.
 */
export class ApiError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

export const badRequest = (message, code = 'BAD_REQUEST') =>
  new ApiError(code, message, 400);

export const notFound = (message = 'Not found.') =>
  new ApiError('NOT_FOUND', message, 404);

export const payloadTooLarge = (message = 'Request body is too large.') =>
  new ApiError('PAYLOAD_TOO_LARGE', message, 413);

export const serviceUnavailable = (message) =>
  new ApiError('AI_NOT_CONFIGURED', message, 503);

export const upstreamError = (message) =>
  new ApiError('AI_UPSTREAM_ERROR', message, 502);
