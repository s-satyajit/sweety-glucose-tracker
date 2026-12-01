import { z } from "zod";

const slots = [
  "MORNING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
] as const;

const dateSchema = z.string().refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}, "Please provide a valid date.");

const valueSchema = z
  .number({
    error: "Please enter a glucose value.",
  })
  .int("Value must be a whole number.")
  .min(40, "Value must be between 40 and 600 mg/dl.")
  .max(600, "Value must be between 40 and 600 mg/dl.");

const slotSchema = z.enum(slots, {
  error: "Please select a valid reading slot.",
});

export const createReadingSchema = z.object({
  reading_date: dateSchema,
  slot: slotSchema,
  value: valueSchema,
});

export const updateReadingSchema = z.object({
  reading_date: dateSchema.optional(),
  slot: slotSchema.optional(),
  value: valueSchema.optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  "Please provide at least one field to update."
);

export const readingIdSchema = z.string().regex(
  /^[1-9]\d*$/,
  "Invalid reading ID."
);

export type ReadingSlot = z.infer<typeof slotSchema>;
export type CreateReadingInput = z.infer<typeof createReadingSchema>;
export type UpdateReadingInput = z.infer<typeof updateReadingSchema>;
