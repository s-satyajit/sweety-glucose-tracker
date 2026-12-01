import type { Request, Response, NextFunction } from "express";
import { reportQuerySchema } from "../validators/report.validator.js";

import {
  generateDailyReport,
  generateMonthToDateReport,
  generateMonthlyReport,
} from "../services/report.service.js";

function validateQuery(req: Request, res: Response) {
  const validation = reportQuerySchema.safeParse(req.query);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: validation.error.issues[0].message,
      code: "VALIDATION_ERROR",
    });

    return null;
  }

  return validation.data;
}

export async function daily(req: Request, res: Response, next: NextFunction) {
  try {
    const query = validateQuery(req, res);
    if (!query) return;

    const report = await generateDailyReport(
      req.user.id,
      query.date
    );

    return res.status(200).json({
      success: true,
      data: { report },
    });
  } catch (error: unknown) {
    next(error);
  }
}

export async function monthToDate(req: Request, res: Response, next: NextFunction) {
  try {
    const query = validateQuery(req, res);
    if (!query) return;

    const report = await generateMonthToDateReport(
      req.user.id,
      query.date
    );

    return res.status(200).json({
      success: true,
      data: { report },
    });
  } catch (error: unknown) {
    next(error);
  }
}

export async function monthly(req: Request, res: Response, next: NextFunction) {
  try {
    const query = validateQuery(req, res);
    if (!query) return;

    const report = await generateMonthlyReport(
      req.user.id,
      query.date
    );

    return res.status(200).json({
      success: true,
      data: { report },
    });
  } catch (error: unknown) {
    next(error);
  }
}