import AppError from "../utils/AppError.js";

import { getDatabaseToday } from "../repositories/reading.repository.js";

import {
  getDailyReport,
  getPeriodReport,
} from "../repositories/report.repository.js";

function normalizeReport(report: { highest: number | null; lowest: number | null; average: number | null; count: number }) {
  return {
    highest: report.highest,
    lowest: report.lowest,
    average: report.average,
    count: report.count,
  };
}

async function resolveReportDate(date?: string): Promise<string> {
  const selectedDate = date || await getDatabaseToday();
  const today = await getDatabaseToday();

  if (selectedDate > today) {
    throw new AppError(
      "Date cannot be in the future.",
      400,
      "FUTURE_DATE"
    );
  }

  return selectedDate;
}

export async function generateDailyReport(userId: string, date?: string) {
  const selectedDate = await resolveReportDate(date);

  const report = await getDailyReport(userId, selectedDate);

  return {
    type: "DAILY",
    date: selectedDate,
    ...normalizeReport(report),
    readings: report.readings,
  };
}

export async function generateMonthToDateReport(userId: string, date?: string) {
  const selectedDate = await resolveReportDate(date);

  const startDate = `${selectedDate.slice(0, 7)}-01`;

  const report = await getPeriodReport(
    userId,
    startDate,
    selectedDate
  );

  return {
    type: "MONTH_TO_DATE",
    start_date: startDate,
    end_date: selectedDate,
    ...normalizeReport(report),
  };
}

export async function generateMonthlyReport(userId: string, date?: string) {
  const selectedDate = await resolveReportDate(date);

  const year = Number(selectedDate.slice(0, 4));
  const month = Number(selectedDate.slice(5, 7));

  const previousMonthDate = new Date(
    Date.UTC(year, month - 2, 1)
  );

  const startDate = previousMonthDate
    .toISOString()
    .slice(0, 10);

  const endDate = new Date(
    Date.UTC(year, month - 1, 0)
  )
    .toISOString()
    .slice(0, 10);

  const report = await getPeriodReport(
    userId,
    startDate,
    endDate
  );

  return {
    type: "MONTHLY",
    start_date: startDate,
    end_date: endDate,
    ...normalizeReport(report),
  };
}
