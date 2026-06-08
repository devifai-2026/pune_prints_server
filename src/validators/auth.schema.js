import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().toLowerCase(),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(1),
});

// Storefront phone auth. The +91 country code is hardcoded server-side, so the
// client only sends a bare 10-digit number.
const phone10 = z
  .string()
  .trim()
  .regex(/^\d{10}$/, "Enter a valid 10-digit mobile number");

// Step 1: request an OTP. Name is OPTIONAL here so existing customers can sign
// in with just their number. The service requires first/last name only when
// the number is new (sign-up) — see auth.service.requestOtp.
export const requestOtpSchema = z.object({
  phone: phone10,
  firstName: z.string().trim().max(40).optional().default(""),
  lastName: z.string().trim().max(40).optional().default(""),
});

// Lightweight lookup so the storefront can decide whether to show the name
// fields (new number → sign-up) before sending an OTP.
export const phoneLookupSchema = z.object({ phone: phone10 });

// Step 2: verify the 4-digit OTP.
export const verifyOtpSchema = z.object({
  phone: phone10,
  code: z.string().trim().regex(/^\d{4}$/, "Enter the 4-digit code"),
});
