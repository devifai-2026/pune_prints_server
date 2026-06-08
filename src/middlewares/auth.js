import ApiError from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/tokens.js";
import User from "../models/User.js";

/**
 * Populates req.user from a valid `Authorization: Bearer <jwt>` header.
 * Use requireAuth to also enforce presence; this one is optional auth.
 */
export async function attachUserIfPresent(req, _res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) return next();
    const token = header.slice(7);
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).select("_id email phone name firstName lastName role");
    if (user) req.user = user;
    next();
  } catch {
    // Bad token → behave as anonymous. requireAuth will reject if needed.
    next();
  }
}

export function requireAuth(req, _res, next) {
  if (!req.user) return next(ApiError.unauthorized());
  next();
}

export function requireAdmin(req, _res, next) {
  if (!req.user) return next(ApiError.unauthorized());
  if (req.user.role !== "admin") return next(ApiError.forbidden("Admin only"));
  next();
}
