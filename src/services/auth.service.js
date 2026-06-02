import crypto from "node:crypto";
import User from "../models/User.js";
import RefreshToken from "../models/RefreshToken.js";
import ApiError from "../utils/ApiError.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/tokens.js";
import config from "../config/env.js";

const hashToken = (t) => crypto.createHash("sha256").update(t).digest("hex");

// Convert "30d", "15m", "12h" → ms
function ttlToMs(s) {
  const m = /^(\d+)\s*([smhd])$/.exec(s);
  if (!m) return 30 * 24 * 60 * 60 * 1000;
  const n = Number(m[1]);
  const u = m[2];
  const mult = u === "s" ? 1e3 : u === "m" ? 6e4 : u === "h" ? 36e5 : 864e5;
  return n * mult;
}

async function issueSession(user, meta = {}) {
  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id });
  await RefreshToken.create({
    user: user.id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + ttlToMs(config.jwt.refreshTtl)),
    userAgent: meta.userAgent,
    ip: meta.ip,
  });
  return { accessToken, refreshToken };
}

export async function register({ name, email, password }, meta) {
  const exists = await User.findOne({ email });
  if (exists) throw ApiError.conflict("Email already registered");
  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ name, email, passwordHash });
  const tokens = await issueSession(user, meta);
  return { user: user.toJSON(), ...tokens };
}

export async function login({ email, password }, meta) {
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user) throw ApiError.unauthorized("Invalid email or password");
  const ok = await user.checkPassword(password);
  if (!ok) throw ApiError.unauthorized("Invalid email or password");
  user.lastLoginAt = new Date();
  await user.save();
  const tokens = await issueSession(user, meta);
  return { user: user.toJSON(), ...tokens };
}

export async function refresh(token, meta) {
  if (!token) throw ApiError.unauthorized("Missing refresh token");
  let payload;
  try { payload = verifyRefreshToken(token); }
  catch { throw ApiError.unauthorized("Invalid refresh token"); }

  const stored = await RefreshToken.findOne({ tokenHash: hashToken(token) });
  if (!stored || stored.revokedAt) throw ApiError.unauthorized("Refresh token revoked");

  const user = await User.findById(payload.sub);
  if (!user) throw ApiError.unauthorized();

  // Rotate: revoke the old token and issue a new one.
  stored.revokedAt = new Date();
  await stored.save();
  const tokens = await issueSession(user, meta);
  return { user: user.toJSON(), ...tokens };
}

export async function logout(token) {
  if (!token) return;
  const stored = await RefreshToken.findOne({ tokenHash: hashToken(token) });
  if (stored && !stored.revokedAt) {
    stored.revokedAt = new Date();
    await stored.save();
  }
}
