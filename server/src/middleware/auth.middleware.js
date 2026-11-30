import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

export function authenticate(req, res, next) {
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
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.sub) {
      throw new Error("Invalid token payload.");
    }

    req.user = {
      id: decoded.sub,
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
