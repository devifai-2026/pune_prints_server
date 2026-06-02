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
 * Cookie options for the refresh token. SameSite=None+Secure when cross-origin.
 */
export function refreshCookieOptions() {
  return {
    httpOnly: true,
    sameSite: config.cookies.sameSite,
    secure: config.cookies.secure,
    domain: config.cookies.domain,
    path: "/api/v1/auth",
    // Mongo refresh TTL is the source of truth; cookie expiry mirrors JWT TTL roughly.
    maxAge: 30 * 24 * 60 * 60 * 1000,
  };
}
