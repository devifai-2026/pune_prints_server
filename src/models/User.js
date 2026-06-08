import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    // Phone is the storefront identifier (stored as 91XXXXXXXXXX). Admins still
    // sign in by email/password via the admin app, so neither field is globally
    // required — `sparse` lets either be absent without colliding on null.
    phone: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, select: false },
    name: { type: String, required: true, trim: true },
    firstName: { type: String, trim: true, default: "" },
    lastName: { type: String, trim: true, default: "" },
    role: { type: String, enum: ["customer", "admin"], default: "customer", index: true },
    // Mock OTP login: code + expiry stored on the user, never serialised.
    otpCode: { type: String, select: false },
    otpExpiresAt: { type: Date, select: false },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

userSchema.methods.checkPassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.statics.hashPassword = function (plain) {
  return bcrypt.hash(plain, 12);
};

userSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    delete ret.passwordHash;
    delete ret.otpCode;
    delete ret.otpExpiresAt;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model("User", userSchema);
