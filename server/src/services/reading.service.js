import AppError from "../utils/AppError.js";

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

const SLOT_LABELS = {
  MORNING: "Morning",
  AFTER_BREAKFAST: "After breakfast",
  AFTER_LUNCH: "After lunch",
  AFTER_DINNER: "After dinner",
};

async function validateDate(readingDate) {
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
  userId,
  readingDate,
  slot,
  excludedReadingId = null
) {
  const existing = await findReadingBySlot(
    userId,
    readingDate,
    slot
  );

  if (existing && String(existing.id) !== String(excludedReadingId)) {
    throw new AppError(
      `You already have a ${SLOT_LABELS[slot]} reading for this date.`,
      409,
      "DUPLICATE_READING"
    );
  }
}

async function validateDailyLimit(
  userId,
  readingDate,
  excludedReadingId = null
) {
  const count = await countReadingsForDate(userId, readingDate);

  if (excludedReadingId !== null) {
    const existing = await findReadingById(
      userId,
      excludedReadingId
    );

    if (existing && existing.reading_date === readingDate) {
      return;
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

function handleDatabaseError(error) {
  if (error.code === "23505") {
    throw new AppError(
      "A reading already exists for this slot and date.",
      409,
      "DUPLICATE_READING"
    );
  }

  throw error;
}

export async function addReading(userId, data) {
  const { reading_date, slot, value } = data;

  await validateDate(reading_date);

  await validateSlotAvailability(userId, reading_date, slot);

  await validateDailyLimit(userId, reading_date);

  try {
    return await insertReading({
      userId,
      readingDate: reading_date,
      slot,
      value,
    });
  } catch (error) {
    handleDatabaseError(error);
  }
}

export async function getAllReadings(userId) {
  return findReadingsByUser(userId);
}

export async function getReading(userId, readingId) {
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

export async function editReading(userId, readingId, data) {
  const existing = await findReadingById(userId, readingId);

  if (!existing) {
    throw new AppError(
      "Reading not found.",
      404,
      "READING_NOT_FOUND"
    );
  }

  const readingDate = data.reading_date ?? (
    typeof existing.reading_date === "string"
      ? existing.reading_date
      : existing.reading_date.toISOString().slice(0, 10)
  );

  const slot = data.slot ?? existing.slot;
  const value = data.value ?? existing.value;

  await validateDate(readingDate);

  await validateSlotAvailability(
    userId,
    readingDate,
    slot,
    readingId
  );

  await validateDailyLimit(
    userId,
    readingDate,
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
  } catch (error) {
    handleDatabaseError(error);
  }
}

export async function removeReading(userId, readingId) {
  const deleted = await deleteReadingById(userId, readingId);

  if (!deleted) {
    throw new AppError(
      "Reading not found.",
      404,
      "READING_NOT_FOUND"
    );
  }

  return deleted;
}
