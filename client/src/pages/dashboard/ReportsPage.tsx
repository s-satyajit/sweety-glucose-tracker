import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
} from "../../services/reading.service";
import type {
  DailyReport,
  MonthToDateReport,
  MonthlyReport,
} from "../../types/report";
import type { ReadingSlot } from "../../types/reading";

type ReportMode = "daily" | "month-to-date" | "monthly";

type ReportData = DailyReport | MonthToDateReport | MonthlyReport;

const SLOT_LABELS: Record<ReadingSlot, string> = {
  MORNING: "Morning",
  AFTER_BREAKFAST: "After breakfast",
  AFTER_LUNCH: "After lunch",
  AFTER_DINNER: "After dinner",
};

function getToday(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong while loading the report.";
}

export default function ReportsPage() {
  const [mode, setMode] = useState<ReportMode>("daily");
  const [selectedDate, setSelectedDate] = useState(getToday);
  const [report, setReport] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    async function loadReport() {
      setIsLoading(true);
      setError("");

      try {
        let result: ReportData;

        if (mode === "daily") {
          result = await getDailyReport(selectedDate);
        } else if (mode === "month-to-date") {
          result = await getMonthToDateReport(selectedDate);
        } else {
          result = await getMonthlyReport(selectedDate);
        }

        if (isActive) {
          setReport(result);
        }
      } catch (err) {
        if (isActive) {
          setReport(null);
          setError(getErrorMessage(err));
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadReport();

    return () => {
      isActive = false;
    };
  }, [mode, selectedDate]);

  const statistics = report;

  const periodLabel =
    report?.type === "DAILY"
      ? formatDate(report.date)
      : report
        ? `${formatDate(report.start_date)} – ${formatDate(report.end_date)}`
        : "";

  const dailyChartData =
    report?.type === "DAILY"
      ? report.readings.map((reading) => ({
          slot: SLOT_LABELS[reading.slot],
          value: reading.value,
        }))
      : [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-teal-700">Analytics</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Glucose Reports
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review your glucose readings and track your progress.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <label
              htmlFor="report-mode"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Report type
            </label>

            <select
              id="report-mode"
              value={mode}
              onChange={(event) =>
                setMode(event.target.value as ReportMode)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 sm:w-56"
            >
              <option value="daily">Daily report</option>
              <option value="month-to-date">Month-to-date report</option>
              <option value="monthly">Previous month report</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="report-date"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Reference date
            </label>

            <input
              id="report-date"
              type="date"
              value={selectedDate}
              max={getToday()}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          {mode === "daily"
            ? "Shows readings recorded on the selected date."
            : mode === "month-to-date"
              ? "Shows readings from the first day of the selected month through the reference date."
              : "Shows readings from the entire calendar month before the reference date."}
        </p>
      </section>

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-teal-600" />
          <p className="mt-3 text-sm text-slate-500">
            Loading report...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="font-medium text-red-700">
            Unable to load report
          </p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
        </div>
      ) : report && statistics ? (
        <>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {mode === "daily"
                ? "Daily overview"
                : mode === "month-to-date"
                  ? "Month-to-date overview"
                  : "Monthly overview"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{periodLabel}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total readings"
              value={statistics.count.toString()}
              description="Recorded readings"
            />
            <StatCard
              label="Highest glucose"
              value={
                statistics.highest === null
                  ? "—"
                  : `${statistics.highest}`
              }
              description="mg/dL"
            />
            <StatCard
              label="Lowest glucose"
              value={
                statistics.lowest === null
                  ? "—"
                  : `${statistics.lowest}`
              }
              description="mg/dL"
            />
            <StatCard
              label="Average glucose"
              value={
                statistics.average === null
                  ? "—"
                  : `${statistics.average.toFixed(1)}`
              }
              description="mg/dL"
            />
          </div>

          {statistics.count === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <h3 className="font-semibold text-slate-800">
                No readings found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                There are no glucose readings for this reporting period.
              </p>
            </div>
          ) : report.type === "DAILY" ? (
            <>
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="font-semibold text-slate-900">
                  Glucose readings by time slot
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Glucose values recorded throughout the selected day.
                </p>

                <div className="mt-6 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={dailyChartData}
                      margin={{
                        top: 10,
                        right: 20,
                        left: 0,
                        bottom: 10,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="slot"
                        tick={{ fontSize: 11 }}
                        interval={0}
                      />
                      <YAxis
                        domain={[0, "auto"]}
                        tick={{ fontSize: 12 }}
                        label={{
                          value: "mg/dL",
                          angle: -90,
                          position: "insideLeft",
                        }}
                      />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="value"
                        name="Glucose"
                        stroke="#0d9488"
                        strokeWidth={3}
                        dot={{ r: 5 }}
                        activeDot={{ r: 7 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-5">
                  <h2 className="font-semibold text-slate-900">
                    Reading history
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Individual readings for {formatDate(report.date)}.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-medium">Time slot</th>
                        <th className="px-5 py-3 font-medium">Glucose</th>
                        <th className="px-5 py-3 font-medium">Unit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {report.readings.map((reading) => (
                        <tr key={reading.id}>
                          <td className="px-5 py-4 font-medium text-slate-700">
                            {SLOT_LABELS[reading.slot]}
                          </td>
                          <td className="px-5 py-4 font-semibold text-slate-900">
                            {reading.value}
                          </td>
                          <td className="px-5 py-4 text-slate-500">
                            mg/dL
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-semibold text-slate-900">
                Reporting period
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                This report covers {periodLabel}.
              </p>
              <p className="mt-3 text-sm text-slate-500">
                A daily trend chart requires daily breakdown data from the
                reporting API. The current aggregate report provides
                statistics for the complete period.
              </p>
            </section>
          )}
        </>
      ) : null}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  description: string;
}

function StatCard({ label, value, description }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
}
