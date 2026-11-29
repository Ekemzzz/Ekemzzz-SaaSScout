import { ApiError } from '../utils/ApiError.js';

// Catch-all for unmatched routes — forwards a 404 to the error handler.
export function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}