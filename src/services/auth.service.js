import crypto from "node:crypto";
import User from "../models/User.js";
import RefreshToken from "../models/RefreshToken.js";
import ApiError from "../utils/ApiError.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/tokens.js";
import config from "../config/env.js";

const hashToken = (t) => crypto.createHash("sha256").update(t).digest("hex");

// Mock OTP setup. No SMS provider is wired up, so any request "sends" a fixed
// dev code and verify accepts it. Swap this for a real generator + SMS gateway
// to go live.
const COUNTRY_CODE = "91";
const MOCK_OTP_CODE = "1234"; // 4-digit dev default
const OTP_TTL_MS = 5 * 60 * 1000;

// Per-number dev overrides — handy demo logins with memorable codes. Any other
// number falls back to MOCK_OTP_CODE.
const DEV_OTP_OVERRIDES = {
  "919876543210": "1234", // demo customer
  "919999900000": "1111", // dummy dev number
};

const mockCodeFor = (canonicalPhone) => DEV_OTP_OVERRIDES[canonicalPhone] || MOCK_OTP_CODE;

// Bare 10-digit number → stored canonical form (e.g. 919876543210).
const toCanonicalPhone = (digits) => `${COUNTRY_CODE}${digits}`;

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

// Quick existence check so the storefront knows whether to collect a name
// (new number = sign-up) before requesting the OTP.
export async function lookupPhone(phone) {
  const canonical = toCanonicalPhone(phone);
  const exists = await User.exists({ phone: canonical });
  return { phone: canonical, exists: Boolean(exists) };
}

// Step 1 of phone auth. Existing numbers sign in with just their phone; new
// numbers must also supply first/last name (sign-up). Stamps a mock OTP and
// returns the dev code so the storefront can surface it during development.
export async function requestOtp({ phone, firstName, lastName }) {
  const canonical = toCanonicalPhone(phone);
  let user = await User.findOne({ phone: canonical });
  const isNewUser = !user;

  if (isNewUser) {
    if (!firstName?.trim() || !lastName?.trim()) {
      // Signal the client to reveal the name fields rather than erroring out.
      throw new ApiError(422, "NEEDS_NAME", "Tell us your name to create your account", { needsName: true });
    }
    const name = `${firstName} ${lastName}`.trim();
    user = await User.create({ phone: canonical, firstName, lastName, name });
  } else if (firstName?.trim() && lastName?.trim()) {
    // Keep the name in sync if the customer re-enters it.
    user.firstName = firstName;
    user.lastName = lastName;
    user.name = `${firstName} ${lastName}`.trim();
  }

  const code = mockCodeFor(canonical);
  user.otpCode = code;
  user.otpExpiresAt = new Date(Date.now() + OTP_TTL_MS);
  await user.save();

  // In a real integration this is where the SMS would be dispatched.
  return { phone: canonical, isNewUser, devCode: code };
}

// Step 2 of phone auth. Validate the code (mock: fixed value, not yet expired)
// and issue a session.
export async function verifyOtp({ phone, code }, meta) {
  const canonical = toCanonicalPhone(phone);
  const user = await User.findOne({ phone: canonical }).select("+otpCode +otpExpiresAt");
  if (!user || !user.otpCode) throw ApiError.unauthorized("Request a new code");
  if (user.otpExpiresAt && user.otpExpiresAt.getTime() < Date.now()) {
    throw ApiError.unauthorized("Code expired, request a new one");
  }
  if (user.otpCode !== code) throw ApiError.unauthorized("Incorrect code");

  user.otpCode = undefined;
  user.otpExpiresAt = undefined;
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
