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
