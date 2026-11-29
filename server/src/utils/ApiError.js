// Operational error with an HTTP status code.
// Throw this anywhere (service/controller); the central error handler
// turns it into a consistent JSON response.
export class ApiError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}