import { useEffect, useState } from "react";
import {
  Activity,
  CalendarDays,
  Pencil,
  Plus,
  TrendingDown,
  TrendingUp,
  Trash2,
  X,
} from "lucide-react";
import { isAxiosError } from "axios";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  deleteReading,
  getDailyReport,
} from "../../services/reading.service";
import AddReadingForm from "./AddReadingForm";
import type { Reading } from "../../types/reading";
import type { DailyReport } from "../../types/report";
import {
  formatReadingDate,
  getTodayDate,
  READING_SLOT_LABELS,
} from "../../utils/reading";

export default function DashboardPage() {
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [report, setReport] = useState<DailyReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingReading, setEditingReading] = useState<Reading | undefined>();
  const [refreshKey, setRefreshKey] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadReport() {
      setIsLoading(true);
      setError("");

      try {
        const dailyReport = await getDailyReport(selectedDate);

        if (isActive) {
          setReport(dailyReport);
        }
      } catch (err) {
        if (isActive) {
          setReport(null);

          if (isAxiosError(err)) {
            setError(
              err.response?.data?.message ||
                "Unable to load your glucose report. Please try again.",
            );
          } else if (err instanceof Error) {
            setError(err.message);
          } else {
            setError("Something went wrong while loading your report.");
          }
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadReport();

    return () => {
      isActive = false;
    };
  }, [selectedDate, refreshKey]);

  function openAddForm() {
    setEditingReading(undefined);
    setActionError("");
    setIsFormOpen(true);
  }

  function openEditForm(reading: Reading) {
    setEditingReading(reading);
    setActionError("");
    setIsFormOpen(true);
  }

  function handleFormSuccess(readingDate: string) {
    setSelectedDate(readingDate);
    setIsFormOpen(false);
    setEditingReading(undefined);
    setActionError("");
    setRefreshKey((current) => current + 1);
  }

  async function handleDelete(reading: Reading) {
    const confirmed = window.confirm(
      `Delete the ${READING_SLOT_LABELS[reading.slot]} reading of ${reading.value} mg/dL?`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(reading.id);
    setActionError("");

    try {
      await deleteReading(reading.id);
      setRefreshKey((current) => current + 1);
    } catch (err) {
      if (isAxiosError(err)) {
        setActionError(
          err.response?.data?.message ||
            "Unable to delete this reading. Please try again.",
        );
      } else if (err instanceof Error) {
        setActionError(err.message);
      } else {
        setActionError("Something went wrong while deleting the reading.");
      }
    } finally {
      setDeletingId(null);
    }
  }

  const summaryCards = [
    {
      label: "Total readings",
      value: report && report.readings.length > 0 ? report.count : "—",
      unit: "readings",
      icon: Activity,
    },
    {
      label: "Highest reading",
      value: report?.highest ?? "—",
      unit: "mg/dL",
      icon: TrendingUp,
    },
    {
      label: "Lowest reading",
      value: report?.lowest ?? "—",
      unit: "mg/dL",
      icon: TrendingDown,
    },
    {
      label: "Average reading",
      value: report?.average?.toFixed(1) ?? "—",
      unit: "mg/dL",
      icon: CalendarDays,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-teal-600">Overview</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Your glucose dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor the readings
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="report-date"
              className="mb-2 block text-xs font-semibold text-slate-500"
            >
              Select date
            </label>
            <input
              id="report-date"
              type="date"
              value={selectedDate}
              max={getTodayDate()}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            />
          </div>

          <button
            onClick={openAddForm}
            className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            <Plus size={18} />
            Add reading
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map(({ label, value, unit, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{label}</p>
              <div className="rounded-xl bg-teal-50 p-2 text-teal-600">
                <Icon size={19} />
              </div>
            </div>

            <p className="mt-5 text-3xl font-bold text-slate-900">
              {isLoading ? "…" : error ? "—" : value}
            </p>
            <p className="mt-1 text-xs text-slate-400">{unit}</p>
          </div>
        ))}
      </section>

      {report && report.readings.length > 0 && !isLoading && !error && (
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-slate-900">Reading trend</h2>
            <p className="mt-1 text-sm text-slate-500">Your recorded values across the day, in mg/dL.</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={report.readings.map((reading) => ({ slot: READING_SLOT_LABELS[reading.slot], value: reading.value }))} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
                <CartesianGrid vertical={false} stroke="#edf1ed" />
                <XAxis dataKey="slot" tick={{ fontSize: 11, fill: "#718078" }} tickLine={false} axisLine={false} />
                <YAxis width={42} tick={{ fontSize: 11, fill: "#718078" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, borderColor: "#e5eae6" }} formatter={(value) => [`${value} mg/dL`, "Glucose"]} />
                <Line type="monotone" dataKey="value" stroke="#176b52" strokeWidth={2.5} dot={{ r: 4, fill: "#176b52" }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Daily readings
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {formatReadingDate(selectedDate)}
          </p>
        </div>

        {actionError && (
          <div className="px-6 pt-5">
            <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
              {actionError}
            </p>
          </div>
        )}

        {isLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading your readings...
          </div>
        ) : error ? (
          <div className="p-6">
            <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
              {error}
            </p>
          </div>
        ) : !report || report.readings.length === 0 ? (
          <div className="p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-600">
              <Activity size={22} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-800">
              No readings for this date
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              No glucose readings
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Time slot</th>
                  <th className="px-6 py-4 font-semibold">Glucose value</th>
                  <th className="px-6 py-4 font-semibold">Unit</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.readings.map((reading) => (
                  <tr key={reading.id} className="text-slate-700">
                    <td className="px-6 py-4 font-medium">
                      {READING_SLOT_LABELS[reading.slot]}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {reading.value}
                    </td>
                    <td className="px-6 py-4 text-slate-500">mg/dL</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(reading)}
                          disabled={deletingId === reading.id}
                          aria-label={`Edit ${READING_SLOT_LABELS[reading.slot]} reading`}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-teal-50 hover:text-teal-700 disabled:opacity-50"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(reading)}
                          disabled={deletingId === reading.id}
                          aria-label={`Delete ${READING_SLOT_LABELS[reading.slot]} reading`}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsFormOpen(false);
              setEditingReading(undefined);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reading-form-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2
                  id="reading-form-title"
                  className="text-xl font-bold text-slate-900"
                >
                  {editingReading ? "Edit glucose reading" : "Add glucose reading"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editingReading
                    ? "Update the details of this reading."
                    : "Enter your reading details below."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsFormOpen(false);
                  setEditingReading(undefined);
                }}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <AddReadingForm
              key={editingReading?.id ?? "new-reading"}
              reading={editingReading}
              onSuccess={handleFormSuccess}
              onCancel={() => {
                setIsFormOpen(false);
                setEditingReading(undefined);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
