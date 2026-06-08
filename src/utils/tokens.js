import jwt from "jsonwebtoken";
import config from "../config/env.js";

export function signAccessToken(payload) {
  return jwt.sign(payload, config.jwt.accessSecret, { expiresIn: config.jwt.accessTtl });
}

export function signRefreshToken(payload) {
  return jwt.sign(payload, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshTtl });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, config.jwt.accessSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, config.jwt.refreshSecret);
}

/**
 * Cookie options for the refresh token.
 *
 * The storefront/admin are deployed on different domains from the API
 * (cross-site), so the refresh cookie MUST be `SameSite=None; Secure` or the
 * browser silently drops it → every /auth/refresh returns 401 and the user is
 * kicked out on reload. We force that whenever the platform is production
 * (Render/Lambda) regardless of env config, and otherwise fall back to env
 * (lax + insecure for same-origin localhost dev).
 */
export function refreshCookieOptions() {
  const isHostedProd =
    process.env.NODE_ENV === "production" ||
    Boolean(process.env.RENDER) ||
    Boolean(process.env.VERCEL) ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);

  const sameSite = isHostedProd ? "none" : config.cookies.sameSite;
  // SameSite=None REQUIRES Secure, or the browser rejects the cookie.
  const secure = sameSite === "none" ? true : config.cookies.secure;

  return {
    httpOnly: true,
    sameSite,
    secure,
    domain: config.cookies.domain,
    path: "/api/v1/auth",
    // Mongo refresh TTL is the source of truth; cookie expiry mirrors JWT TTL roughly.
    maxAge: 30 * 24 * 60 * 60 * 1000,
  };
}
