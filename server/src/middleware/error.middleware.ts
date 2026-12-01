import type { Request, Response, NextFunction } from "express";
export function errorHandler(error: unknown, req: Request, res: Response, _next: NextFunction): void {
  const appError = error instanceof Error ? error : new Error("Unknown error");
  const statusCode = "statusCode" in appError && typeof appError.statusCode === "number"
    ? appError.statusCode
    : 500;
  const code = "code" in appError && typeof appError.code === "string"
    ? appError.code
    : "INTERNAL_SERVER_ERROR";

  if (statusCode >= 500) {
    console.error(appError);
  }

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal server error."
        : appError.message,
    code,
  });
}
