/**
 * Domain error with HTTP status. Anything thrown that isn't an ApiError is
 * treated as a 500 by the error middleware.
 */
export default class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static badRequest(message, details) { return new ApiError(400, "BAD_REQUEST", message, details); }
  static unauthorized(message = "Not authenticated") { return new ApiError(401, "UNAUTHORIZED", message); }
  static forbidden(message = "Not allowed") { return new ApiError(403, "FORBIDDEN", message); }
  static notFound(message = "Not found") { return new ApiError(404, "NOT_FOUND", message); }
  static conflict(message, details) { return new ApiError(409, "CONFLICT", message, details); }
  static unprocessable(message, details) { return new ApiError(422, "UNPROCESSABLE", message, details); }
  static tooMany(message = "Too many requests") { return new ApiError(429, "TOO_MANY_REQUESTS", message); }
  static internal(message = "Internal server error") { return new ApiError(500, "INTERNAL", message); }
}
