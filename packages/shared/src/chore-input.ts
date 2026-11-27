export type ChoreInput = {
  title: string;
  points: number;
  kidId: string | null;
};

export type ChoreInputResult =
  | { ok: true; chore: ChoreInput }
  | { ok: false; errors: { title?: string; points?: string; kidId?: string } };

export function validateChoreInput(_input: unknown): ChoreInputResult {
  throw new Error("not implemented");
}
