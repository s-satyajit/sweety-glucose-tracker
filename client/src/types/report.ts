import type { Reading } from "./reading";

export interface ReportStatistics {
  highest: number | null;
  lowest: number | null;
  average: number | null;
  count: number;
}

export interface DailyReport extends ReportStatistics {
  type: "DAILY";
  date: string;
  readings: Reading[];
}

export interface MonthToDateReport extends ReportStatistics {
  type: "MONTH_TO_DATE";
  start_date: string;
  end_date: string;
}

export interface MonthlyReport extends ReportStatistics {
  type: "MONTHLY";
  start_date: string;
  end_date: string;
}
