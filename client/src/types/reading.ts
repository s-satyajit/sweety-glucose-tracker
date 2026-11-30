export type ReadingSlot =
  | "MORNING"
  | "AFTER_BREAKFAST"
  | "AFTER_LUNCH"
  | "AFTER_DINNER";

export interface Reading {
  id: string;
  reading_date: string;
  slot: ReadingSlot;
  value: number;
  created_at: string;
  updated_at: string;
}

export interface CreateReadingPayload {
  reading_date: string;
  slot: ReadingSlot;
  value: number;
}

export interface UpdateReadingPayload {
  reading_date?: string;
  slot?: ReadingSlot;
  value?: number;
}
