import AppError from "../utils/AppError.js";

export function verifyOrigin(req, res, next) {
  const origin = req.get("Origin");
  const allowedOrigin =
    process.env.CLIENT_URL || "http://localhost:5173";

  if (origin && origin !== allowedOrigin) {
    return next(
      new AppError(
        "Request origin is not allowed.",
        403,
        "INVALID_ORIGIN"
      )
    );
  }

  next();
}
