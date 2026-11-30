import AppError from "../utils/AppError.js";
import { getDatabaseToday } from "../repositories/reading.repository.js";
import {
  getReadingStats,
  getDailyReadings,
  getPreviousMonthRange,
} from "../repositories/report.repository.js";

function getNextDate(date) {
  const result = new Date(`${date}T00:00:00.000Z`);
  result.setUTCDate(result.getUTCDate() + 1);
  return result.toISOString().slice(0, 10);
}

function getFirstDayOfMonth(date) {
  return `${date.slice(0, 7)}-01`;
}

async function validateSelectedDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new AppError("Please provide a valid date.", 400, "INVALID_DATE");
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    throw new AppError("Please provide a valid date.", 400, "INVALID_DATE");
  }

  const today = await getDatabaseToday();

  if (date > today) {
    throw new AppError(
      "Date cannot be in the future.",
      400,
      "FUTURE_DATE"
    );
  }
}

function formatStats(stats) {
  return {
    highest: stats.highest,
    lowest: stats.lowest,
    average:
      stats.average === null ? null : Number(stats.average),
    count: stats.count,
  };
}

export async function getDailyReport(userId, date) {
  await validateSelectedDate(date);

  const endDate = getNextDate(date);

  const [stats, readings] = await Promise.all([
    getReadingStats(userId, date, endDate),
    getDailyReadings(userId, date),
  ]);

  return {
    period: {
      type: "daily",
      start_date: date,
      end_date: date,
    },
    stats: formatStats(stats),
    readings,
  };
}

export async function getMonthToDateReport(userId, date) {
  await validateSelectedDate(date);

  const startDate = getFirstDayOfMonth(date);
  const endDate = getNextDate(date);

  const stats = await getReadingStats(userId, startDate, endDate);

  return {
    period: {
      type: "month_to_date",
      start_date: startDate,
      end_date: date,
    },
    stats: formatStats(stats),
  };
}

export async function getMonthlyReport(userId) {
  const { start_date, end_date } = await getPreviousMonthRange();

  const stats = await getReadingStats(userId, start_date, end_date);

  return {
    period: {
      type: "monthly",
      start_date,
      end_date: getPreviousDay(end_date),
    },
    stats: formatStats(stats),
  };
}

function getPreviousDay(date) {
  const result = new Date(`${date}T00:00:00.000Z`);
  result.setUTCDate(result.getUTCDate() - 1);
  return result.toISOString().slice(0, 10);
}