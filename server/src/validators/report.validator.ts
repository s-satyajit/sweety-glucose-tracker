import { z } from "zod";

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

export const reportQuerySchema = z.object({
  date: dateSchema.optional(),
});

export type ReportQuery = z.infer<typeof reportQuerySchema>;
