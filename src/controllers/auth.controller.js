import asyncHandler from "../utils/asyncHandler.js";
import { ok, created } from "../utils/respond.js";
import { refreshCookieOptions } from "../utils/tokens.js";
import * as authService from "../services/auth.service.js";

const REFRESH_COOKIE = "pp_refresh";

function meta(req) {
  return { userAgent: req.headers["user-agent"], ip: req.ip };
}

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body, meta(req));
  res.cookie(REFRESH_COOKIE, result.refreshToken, refreshCookieOptions());
  return created(res, { user: result.user, accessToken: result.accessToken });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body, meta(req));
  res.cookie(REFRESH_COOKIE, result.refreshToken, refreshCookieOptions());
  return ok(res, { user: result.user, accessToken: result.accessToken });
});

// Phone auth — step 0: does this number already have an account?
export const lookupPhone = asyncHandler(async (req, res) => {
  const result = await authService.lookupPhone(req.body.phone);
  return ok(res, result);
});

// Phone auth — step 1: request a (mock) OTP.
export const requestOtp = asyncHandler(async (req, res) => {
  const result = await authService.requestOtp(req.body);
  return ok(res, result);
});

// Phone auth — step 2: verify the code and start a session.
export const verifyOtp = asyncHandler(async (req, res) => {
  const result = await authService.verifyOtp(req.body, meta(req));
  res.cookie(REFRESH_COOKIE, result.refreshToken, refreshCookieOptions());
  return ok(res, { user: result.user, accessToken: result.accessToken });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  const result = await authService.refresh(token, meta(req));
  res.cookie(REFRESH_COOKIE, result.refreshToken, refreshCookieOptions());
  return ok(res, { user: result.user, accessToken: result.accessToken });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  await authService.logout(token);
  res.clearCookie(REFRESH_COOKIE, refreshCookieOptions());
  return ok(res, { loggedOut: true });
});

export const me = asyncHandler(async (req, res) => {
  return ok(res, { user: req.user });
});
