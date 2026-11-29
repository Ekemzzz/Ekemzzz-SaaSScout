// Wraps async route handlers so rejected promises reach the error handler.
// (Express 5 does this natively, but the wrapper keeps handlers explicit
// and portable.) Usage: router.get('/', asyncHandler(async (req, res) => {...}))
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);