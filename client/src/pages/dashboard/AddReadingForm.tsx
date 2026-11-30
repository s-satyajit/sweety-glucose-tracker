import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import {
  createReading,
  updateReading,
} from "../../services/reading.service";
import type {
  CreateReadingPayload,
  Reading,
  ReadingSlot,
} from "../../types/reading";
import { getTodayDate } from "../../utils/reading";

interface AddReadingFormProps {
  onSuccess: (readingDate: string) => void;
  onCancel: () => void;
  reading?: Reading;
}

const slots: { value: ReadingSlot; label: string }[] = [
  { value: "MORNING", label: "Morning (Fasting)" },
  { value: "AFTER_BREAKFAST", label: "After breakfast" },
  { value: "AFTER_LUNCH", label: "After lunch" },
  { value: "AFTER_DINNER", label: "After dinner" },
];

export default function AddReadingForm({
  onSuccess,
  onCancel,
  reading,
}: AddReadingFormProps) {
  const [date, setDate] = useState(reading?.reading_date ?? getTodayDate());
  const [slot, setSlot] = useState<ReadingSlot>(
    reading?.slot ?? "MORNING",
  );
  const [value, setValue] = useState(
    reading ? String(reading.value) : "",
  );
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!value.trim()) {
      setError("Please enter a glucose value.");
      return;
    }

    const numericValue = Number(value);

    if (
      !Number.isInteger(numericValue) ||
      numericValue < 40 ||
      numericValue > 600
    ) {
      setError("Value must be between 40 and 600 mg/dl.");
      return;
    }

    if (!date) {
      setError("Please select a date.");
      return;
    }

    if (date > getTodayDate()) {
      setError("Date cannot be in the future.");
      return;
    }

    const payload: CreateReadingPayload = {
      reading_date: date,
      slot,
      value: numericValue,
    };

    setIsSubmitting(true);

    try {
      if (reading) {
        await updateReading(reading.id, payload);
      } else {
        await createReading(payload);
      }

      onSuccess(date);
    } catch (err) {
      if (isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            `Unable to ${reading ? "update" : "save"} the reading. Please try again.`,
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="reading-date"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Reading date
        </label>
        <input
          id="reading-date"
          type="date"
          value={date}
          max={getTodayDate()}
          onChange={(event) => setDate(event.target.value)}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          required
        />
      </div>

      <div>
        <label
          htmlFor="reading-slot"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Time slot
        </label>
        <select
          id="reading-slot"
          value={slot}
          onChange={(event) =>
            setSlot(event.target.value as ReadingSlot)
          }
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
        >
          {slots.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="glucose-value"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Glucose value (mg/dL)
        </label>
        <input
          id="glucose-value"
          type="number"
          min="40"
          max="600"
          step="1"
          inputMode="numeric"
          placeholder="e.g. 105"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          required
        />
        <p className="mt-1.5 text-xs text-slate-400">
          Enter a whole number between 40 and 600.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? reading
              ? "Updating..."
              : "Saving..."
            : reading
              ? "Update reading"
              : "Save reading"}
        </button>
      </div>
    </form>
  );
}
