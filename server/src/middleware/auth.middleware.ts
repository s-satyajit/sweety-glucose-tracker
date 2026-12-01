import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.access_token;

  if (!token) {
    return next(
      new AppError(
        "Authentication required.",
        401,
        "UNAUTHENTICATED"
      )
    );
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      throw new Error("JWT_SECRET must contain at least 32 characters.");
    }
    const decoded = jwt.verify(token, secret);

    if (typeof decoded !== "object" || !decoded.sub) {
      throw new Error("Invalid token payload.");
    }

    req.user = {
      id: String(decoded.sub),
    };

    next();
  } catch {
    next(
      new AppError(
        "Invalid or expired session. Please log in again.",
        401,
        "INVALID_SESSION"
      )
    );
  }
}
