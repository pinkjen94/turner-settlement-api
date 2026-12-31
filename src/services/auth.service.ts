import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { User, type IUserDocument } from "../models/User.model.js";
import { signToken } from "../utils/jwt.js";
import { AppError } from "../middleware/errorHandler.js";

export interface AuthUserResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  companyName: string;
  phone?: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUserResponse;
}

function toAuthUser(user: IUserDocument): AuthUserResponse {
  return {
    id: String(user._id),
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    companyName: user.companyName,
    phone: user.phone,
  };
}

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  companyName: string;
  phone?: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegisterInput(input: RegisterInput) {
  const errors: Record<string, string[]> = {};

  if (!input.firstName?.trim()) errors.firstName = ["First name is required"];
  if (!input.lastName?.trim()) errors.lastName = ["Last name is required"];
  if (!input.email?.trim()) {
    errors.email = ["Email is required"];
  } else if (!EMAIL_REGEX.test(input.email)) {
    errors.email = ["Enter a valid email address"];
  }
  if (!input.companyName?.trim()) {
    errors.companyName = ["Company name is required"];
  }
  if (!input.password) {
    errors.password = ["Password is required"];
  } else if (input.password.length < 8) {
    errors.password = ["Password must be at least 8 characters"];
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(422, "Validation failed", errors);
  }
}

function validateSignInInput(input: SignInInput) {
  const errors: Record<string, string[]> = {};

  if (!input.email?.trim()) {
    errors.email = ["Email is required"];
  } else if (!EMAIL_REGEX.test(input.email)) {
    errors.email = ["Enter a valid email address"];
  }
  if (!input.password) errors.password = ["Password is required"];

  if (Object.keys(errors).length > 0) {
    throw new AppError(422, "Validation failed", errors);
  }
}

export async function registerUser(input: RegisterInput): Promise<AuthResponse> {
  validateRegisterInput(input);

  const email = input.email.trim().toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError(409, "An account with this email already exists");
  }

  const hashedPassword = await bcrypt.hash(input.password, 12);

  const user = await User.create({
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email,
    password: hashedPassword,
    companyName: input.companyName.trim(),
    phone: input.phone?.trim() || undefined,
  });

  const { Project } = await import("../models/Project.model.js");
  await Project.updateMany({}, { $addToSet: { assignedUserIds: user._id } });

  const token = signToken(String(user._id));

  return { token, user: toAuthUser(user) };
}

export async function signInUser(input: SignInInput): Promise<AuthResponse> {
  validateSignInInput(input);

  const email = input.email.trim().toLowerCase();
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(input.password))) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = signToken(String(user._id));

  return { token, user: toAuthUser(user) };
}

export interface ResetPasswordDevInput {
  email: string;
}

export interface ResetPasswordDevResponse {
  email: string;
  newPassword: string;
  message: string;
}

function validateResetPasswordDevInput(input: ResetPasswordDevInput) {
  const errors: Record<string, string[]> = {};

  if (!input.email?.trim()) {
    errors.email = ["Email is required"];
  } else if (!EMAIL_REGEX.test(input.email)) {
    errors.email = ["Enter a valid email address"];
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(422, "Validation failed", errors);
  }
}

function generateDevPassword(): string {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
  const bytes = crypto.randomBytes(12);
  let password = "";
  for (let i = 0; i < 12; i += 1) {
    password += chars[bytes[i]! % chars.length];
  }
  return password;
}

/**
 * Development-only reset: returns the new password in the response (no email).
 * Disabled in production unless ALLOW_DEV_PASSWORD_RESET=true.
 */
export async function resetPasswordDev(
  input: ResetPasswordDevInput
): Promise<ResetPasswordDevResponse> {
  const allowInProduction = process.env.ALLOW_DEV_PASSWORD_RESET === "true";
  if (process.env.NODE_ENV === "production" && !allowInProduction) {
    throw new AppError(
      403,
      "Password reset is not available in production"
    );
  }

  validateResetPasswordDevInput(input);

  const email = input.email.trim().toLowerCase();
  const user = await User.findOne({ email });

  if (!user) {
    throw new AppError(404, "No account found with this email");
  }

  const newPassword = generateDevPassword();
  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();

  return {
    email,
    newPassword,
    message:
      "Development reset: your new password is shown below. It was not emailed. Sign in and change it when a production reset flow is available.",
  };
}
