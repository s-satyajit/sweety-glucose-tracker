import type { Request, Response, NextFunction } from "express";
import { checkDatabaseConnection } from "../config/database.js";

export async function getHealth(req: Request, res: Response, next: NextFunction) {
  try {
    await checkDatabaseConnection();

    res.status(200).json({
      success: true,
      message: "Sweety API is healthy.",
      data: {
        api: "operational",
        database: "connected",
      },
    });
  } catch (error: unknown) {
    next(error);
  }
}
