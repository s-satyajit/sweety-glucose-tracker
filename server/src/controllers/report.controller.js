import { z } from "zod";
import {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
} from "../services/report.service.js";

const dateQuerySchema = z.object({
  date: z.string().min(1, "Please provide a date."),
});

function validateDateQuery(req, res) {
  const validation = dateQuerySchema.safeParse(req.query);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: validation.error.issues[0].message,
      code: "VALIDATION_ERROR",
    });

    return null;
  }

  return validation.data.date;
}

export async function daily(req, res, next) {
  try {
    const date = validateDateQuery(req, res);
    if (!date) return;

    const report = await getDailyReport(req.user.id, date);

    return res.status(200).json({
      success: true,
      data: { report },
    });
  } catch (error) {
    next(error);
  }
}

export async function monthToDate(req, res, next) {
  try {
    const date = validateDateQuery(req, res);
    if (!date) return;

    const report = await getMonthToDateReport(req.user.id, date);

    return res.status(200).json({
      success: true,
      data: { report },
    });
  } catch (error) {
    next(error);
  }
}

export async function monthly(req, res, next) {
  try {
    const report = await getMonthlyReport(req.user.id);

    return res.status(200).json({
      success: true,
      data: { report },
    });
  } catch (error) {
    next(error);
  }
}