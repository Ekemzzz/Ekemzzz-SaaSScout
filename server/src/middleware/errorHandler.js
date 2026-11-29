import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

// Central error handler — the LAST middleware registered in app.js.
// Every error thrown or forwarded via next(err) lands here.
// Error response shape: { success: false, message, details? }
// Express requires the 4-arg signature to recognize this as an error handler.
export function errorHandler(err, req, res, _next) {
  let statusCode = 500;
  let message = 'Internal server error';
  let details;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err.type === 'entity.parse.failed') {
    // Malformed JSON body from express.json()
    statusCode = 400;
    message = 'Invalid JSON in request body';
  }

  if (statusCode >= 500) {
    console.error('[error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(env.NODE_ENV === 'development' && statusCode >= 500
      ? { stack: err.stack }
      : {}),
  });
}