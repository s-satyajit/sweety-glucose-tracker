import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import {
  createUser,
  findUserByEmail,
  findUserById,
} from "../repositories/user.repository.js";

import AppError from "../utils/AppError.js";

const SALT_ROUNDS = 12;

interface Credentials { email: string; password: string }
interface Registration extends Credentials { name: string }

function generateToken(user: { id: string }): string {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters.");
  }

  return jwt.sign(
    { sub: String(user.id) },
    process.env.JWT_SECRET,
    { expiresIn: (process.env.JWT_EXPIRES_IN || "1d") as jwt.SignOptions["expiresIn"] }
  );
}

export async function registerUser({ name, email, password }: Registration) {
  const normalizedEmail = email.toLowerCase();

  const existingUser = await findUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new AppError(
      "An account with this email already exists.",
      409,
      "EMAIL_ALREADY_EXISTS"
    );
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  let user;

  try {
    user = await createUser({
      name,
      email: normalizedEmail,
      passwordHash,
    });
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      throw new AppError(
        "An account with this email already exists.",
        409,
        "EMAIL_ALREADY_EXISTS"
      );
    }

    throw error;
  }

  return {
    user,
    token: generateToken(user),
  };
}

export async function loginUser({ email, password }: Credentials) {
  const normalizedEmail = email.toLowerCase();

  const user = await findUserByEmail(normalizedEmail);

  if (!user) {
    throw new AppError(
      "Invalid email or password.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!passwordMatches) {
    throw new AppError(
      "Invalid email or password.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      created_at: user.created_at,
    },
    token: generateToken(user),
  };
}

export async function getAuthenticatedUser(userId: string) {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError(
      "User account not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  return user;
}
