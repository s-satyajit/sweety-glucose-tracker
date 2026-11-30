import api from "../lib/api";
import type { ApiResponse } from "../types/api";
import type {
  CreateReadingPayload,
  Reading,
  UpdateReadingPayload,
} from "../types/reading";
import type {
  DailyReport,
  MonthToDateReport,
  MonthlyReport,
} from "../types/report";

interface DailyReportResponse {
  report: DailyReport;
}

interface MonthToDateReportResponse {
  report: MonthToDateReport;
}

interface MonthlyReportResponse {
  report: MonthlyReport;
}

interface ReadingResponse {
  reading: Reading;
}

function extractReading(
  result: Reading | ReadingResponse | undefined,
): Reading {
  if (!result) {
    throw new Error("The server returned an empty reading response.");
  }

  const reading = "reading" in result ? result.reading : result;

  if (!reading || typeof reading.value !== "number") {
    throw new Error("The server returned an invalid reading response.");
  }

  return reading;
}

export async function getDailyReport(
  date: string,
): Promise<DailyReport> {
  const response = await api.get<
    ApiResponse<DailyReport | DailyReportResponse>
  >("/reports/daily", {
    params: { date },
  });

  const result = response.data.data;

  if (!result) {
    throw new Error("The daily report response was empty.");
  }

  const report = "report" in result ? result.report : result;

  if (!report || report.type !== "DAILY") {
    throw new Error("The server returned an invalid daily report.");
  }

  return report;
}


export async function getReadings(): Promise<Reading[]> {
  const response = await api.get<
    ApiResponse<Reading[] | { readings: Reading[] }>
  >("/readings");

  const result = response.data.data;

  if (Array.isArray(result)) {
    return result;
  }

  if (result && Array.isArray(result.readings)) {
    return result.readings;
  }

  throw new Error("The server returned an invalid readings response.");
}


export async function getMonthToDateReport(
  date: string,
): Promise<MonthToDateReport> {
  const response = await api.get<
    ApiResponse<MonthToDateReport | MonthToDateReportResponse>
  >("/reports/month-to-date", {
    params: { date },
  });

  const result = response.data.data;

  if (!result) {
    throw new Error("The month-to-date report response was empty.");
  }

  const report = "report" in result ? result.report : result;

  if (!report || report.type !== "MONTH_TO_DATE") {
    throw new Error("The server returned an invalid month-to-date report.");
  }

  return report;
}

export async function getMonthlyReport(
  date: string,
): Promise<MonthlyReport> {
  const response = await api.get<
    ApiResponse<MonthlyReport | MonthlyReportResponse>
  >("/reports/monthly", {
    params: { date },
  });

  const result = response.data.data;

  if (!result) {
    throw new Error("The monthly report response was empty.");
  }

  const report = "report" in result ? result.report : result;

  if (!report || report.type !== "MONTHLY") {
    throw new Error("The server returned an invalid monthly report.");
  }

  return report;
}

export async function createReading(
  payload: CreateReadingPayload,
): Promise<Reading> {
  const response = await api.post<
    ApiResponse<Reading | ReadingResponse>
  >("/readings", payload);

  return extractReading(response.data.data);
}

export async function updateReading(
  id: string,
  payload: UpdateReadingPayload,
): Promise<Reading> {
  const response = await api.patch<
    ApiResponse<Reading | ReadingResponse>
  >(`/readings/${id}`, payload);

  return extractReading(response.data.data);
}

export async function deleteReading(id: string): Promise<void> {
  await api.delete(`/readings/${id}`);
}
