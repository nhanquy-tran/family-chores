import { z } from "zod";

export type ChoreInput = {
  title: string;
  points: number;
  kidId: string | null;
};

export type ChoreInputResult =
  | { ok: true; chore: ChoreInput }
  | { ok: false; errors: { title?: string; points?: string; kidId?: string } };

const TITLE_MESSAGE = "Title must be 1 to 60 characters";
const POINTS_MESSAGE = "Points must be a whole number from 1 to 100";
const KID_MESSAGE = "Kid must be a valid id";

const titleSchema = z.string().trim().min(1).max(60);
const pointsSchema = z.number().int().min(1).max(100);
const kidIdSchema = z.string().uuid().nullable().optional();

export function validateChoreInput(input: unknown): ChoreInputResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, errors: { title: TITLE_MESSAGE, points: POINTS_MESSAGE } };
  }

  const record = input as Record<string, unknown>;

  const title = titleSchema.safeParse(record.title);
  const points = pointsSchema.safeParse(record.points);
  const kidId = kidIdSchema.safeParse(record.kidId);

  const errors: { title?: string; points?: string; kidId?: string } = {};
  if (!title.success) errors.title = TITLE_MESSAGE;
  if (!points.success) errors.points = POINTS_MESSAGE;
  if (!kidId.success) errors.kidId = KID_MESSAGE;

  if (title.success && points.success && kidId.success) {
    return {
      ok: true,
      chore: {
        title: title.data,
        points: points.data,
        kidId: kidId.data ?? null,
      },
    };
  }

  return { ok: false, errors };
}
