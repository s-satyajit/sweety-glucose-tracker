import AppError from "../utils/AppError.js";

import type {
  ReadingSlot,
  CreateReadingInput,
  UpdateReadingInput,
} from "../validators/reading.validator.js";

import {
  getDatabaseToday,
  findReadingBySlot,
  countReadingsForDate,
  createReading as insertReading,
  findReadingsByUser,
  findReadingById,
  updateReadingById,
  deleteReadingById,
} from "../repositories/reading.repository.js";

const SLOT_LABELS: Record<ReadingSlot, string> = {
  MORNING: "Morning",
  AFTER_BREAKFAST: "After breakfast",
  AFTER_LUNCH: "After lunch",
  AFTER_DINNER: "After dinner",
};

async function validateDate(readingDate: string): Promise<void> {
  const today = await getDatabaseToday();

  if (readingDate > today) {
    throw new AppError(
      "Date cannot be in the future.",
      400,
      "FUTURE_DATE"
    );
  }
}

async function validateSlotAvailability(
  userId: string,
  readingDate: string,
  slot: ReadingSlot,
  excludedReadingId: string | null = null
): Promise<void> {
  const existing = await findReadingBySlot(
    userId,
    readingDate,
    slot
  );

  if (
    existing &&
    String(existing.id) !== String(excludedReadingId)
  ) {
    throw new AppError(
      `You already have a ${SLOT_LABELS[slot]} reading for this date.`,
      409,
      "DUPLICATE_READING"
    );
  }
}

async function validateDailyLimit(
  userId: string,
  readingDate: string,
  excludedReadingId: string | null = null
): Promise<void> {
  const count = await countReadingsForDate(
    userId,
    readingDate
  );

  if (excludedReadingId !== null) {
    const existing = await findReadingById(
      userId,
      excludedReadingId
    );

    if (existing) {
      const existingDate =
        typeof existing.reading_date === "string"
          ? existing.reading_date
          : existing.reading_date.toISOString().slice(0, 10);

      if (existingDate === readingDate) {
        return;
      }
    }
  }

  if (count >= 4) {
    throw new AppError(
      "You can add only 4 readings per day.",
      400,
      "DAILY_READING_LIMIT"
    );
  }
}

function handleDatabaseError(error: unknown): never {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  ) {
    throw new AppError(
      "A reading already exists for this slot and date.",
      409,
      "DUPLICATE_READING"
    );
  }

  throw error;
}

export async function addReading(
  userId: string,
  data: CreateReadingInput
) {
  const { reading_date, slot, value } = data;

  await validateDate(reading_date);

  // Check the daily limit before checking duplicate slots.
  await validateDailyLimit(userId, reading_date);

  await validateSlotAvailability(
    userId,
    reading_date,
    slot
  );

  try {
    return await insertReading({
      userId,
      readingDate: reading_date,
      slot,
      value,
    });
  } catch (error: unknown) {
    handleDatabaseError(error);
  }
}

export async function getAllReadings(userId: string) {
  return findReadingsByUser(userId);
}

export async function getReading(
  userId: string,
  readingId: string
) {
  const reading = await findReadingById(userId, readingId);

  if (!reading) {
    throw new AppError(
      "Reading not found.",
      404,
      "READING_NOT_FOUND"
    );
  }

  return reading;
}

export async function editReading(
  userId: string,
  readingId: string,
  data: UpdateReadingInput
) {
  const existing = await findReadingById(userId, readingId);

  if (!existing) {
    throw new AppError(
      "Reading not found.",
      404,
      "READING_NOT_FOUND"
    );
  }

  const readingDate =
    data.reading_date ??
    (typeof existing.reading_date === "string"
      ? existing.reading_date
      : existing.reading_date.toISOString().slice(0, 10));

  const slot = data.slot ?? existing.slot;
  const value = data.value ?? existing.value;

  await validateDate(readingDate);

  // Check the daily limit before checking duplicate slots.
  await validateDailyLimit(
    userId,
    readingDate,
    readingId
  );

  await validateSlotAvailability(
    userId,
    readingDate,
    slot,
    readingId
  );

  try {
    return await updateReadingById({
      userId,
      readingId,
      readingDate,
      slot,
      value,
    });
  } catch (error: unknown) {
    handleDatabaseError(error);
  }
}

export async function removeReading(
  userId: string,
  readingId: string
) {
  const deleted = await deleteReadingById(
    userId,
    readingId
  );

  if (!deleted) {
    throw new AppError(
      "Reading not found.",
      404,
      "READING_NOT_FOUND"
    );
  }

  return deleted;
}
