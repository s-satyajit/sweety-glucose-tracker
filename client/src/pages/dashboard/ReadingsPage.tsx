import { useEffect, useState } from "react";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import AddReadingForm from "./AddReadingForm";
import { deleteReading, getReadings } from "../../services/reading.service";
import type { Reading, ReadingSlot } from "../../types/reading";

const SLOT_LABELS: Record<ReadingSlot, string> = {
  MORNING: "Morning (Fasting)",
  AFTER_BREAKFAST: "After breakfast",
  AFTER_LUNCH: "After lunch",
  AFTER_DINNER: "After dinner",
};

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

  return "Something went wrong. Please try again.";
}

export default function ReadingsPage() {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingReading, setEditingReading] = useState<Reading | undefined>();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isActive = true;

    getReadings()
      .then((result) => {
        if (!isActive) {
          return;
        }

        const sortedReadings = [...result].sort((a, b) => {
          const dateComparison = b.reading_date.localeCompare(a.reading_date);

          if (dateComparison !== 0) {
            return dateComparison;
          }

          return a.slot.localeCompare(b.slot);
        });

        setReadings(sortedReadings);
      })
      .catch((err: unknown) => {
        if (isActive) {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [refreshKey]);

  function refreshReadings() {
    setIsLoading(true);
    setError("");
    setRefreshKey((current) => current + 1);
  }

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

  function handleFormSuccess() {
    setIsFormOpen(false);
    setEditingReading(undefined);
    refreshReadings();
  }

  async function handleDelete(reading: Reading) {
    const confirmed = window.confirm(
      `Delete the ${SLOT_LABELS[reading.slot]} reading from ${formatDate(reading.reading_date)}?`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(reading.id);
    setActionError("");

    try {
      await deleteReading(reading.id);
      refreshReadings();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-teal-700">Management</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Glucose Readings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage all your recorded glucose readings.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
        >
          <Plus size={18} />
          Add reading
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total readings</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {readings.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Available slots per day</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">4</p>
        </div>
      </div>

      {actionError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {actionError}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 p-5">
          <div>
            <h2 className="font-semibold text-slate-900">All readings</h2>
            <p className="mt-1 text-sm text-slate-500">
              Your readings, ordered from newest to oldest.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshReadings}
            disabled={isLoading}
            aria-label="Refresh readings"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={isLoading ? "animate-spin" : ""}
            />
          </button>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading readings...
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={refreshReadings}
              className="mt-3 text-sm font-semibold text-teal-700 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : readings.length === 0 ? (
          <div className="p-12 text-center">
            <h3 className="font-semibold text-slate-800">No readings yet</h3>
            <p className="mt-2 text-sm text-slate-500">
              Add your first glucose reading to get started.
            </p>
            <button
              type="button"
              onClick={openAddForm}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <Plus size={16} />
              Add your first reading
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="whitespace-nowrap px-5 py-3 font-medium">
                    Date
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium">
                    Time slot
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium">
                    Glucose value
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {readings.map((reading) => (
                  <tr key={reading.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                      {formatDate(reading.reading_date)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">
                      {SLOT_LABELS[reading.slot]}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="font-semibold text-slate-900">
                        {reading.value}
                      </span>
                      <span className="ml-1 text-xs text-slate-500">
                        mg/dL
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(reading)}
                          aria-label="Edit reading"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-teal-50 hover:text-teal-700"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleDelete(reading)}
                          disabled={deletingId === reading.id}
                          aria-label="Delete reading"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          <Trash2 size={16} />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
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
