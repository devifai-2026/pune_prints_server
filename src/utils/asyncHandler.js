/**
 * Wraps an async route handler so thrown errors flow to the central error
 * middleware instead of becoming unhandled rejections.
 */
export default function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
