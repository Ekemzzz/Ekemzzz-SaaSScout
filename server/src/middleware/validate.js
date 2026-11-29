import { z } from 'zod';
import { ApiError } from '../utils/ApiError.js';

// validateBody(schema) — parses req.body with a zod schema, replaces it with
// the sanitized result, or forwards a 400 with human-readable issues.
export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return next(new ApiError(400, 'Validation failed', z.prettifyError(result.error)));
  }
  req.body = result.data;
  next();
};

// validateQuery(schema) — same contract for query strings. Express 5 exposes
// req.query as a getter-only accessor, so the parsed result is attached as
// req.validatedQuery instead of replacing req.query.
export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    return next(new ApiError(400, 'Validation failed', z.prettifyError(result.error)));
  }
  req.validatedQuery = result.data;
  next();
};