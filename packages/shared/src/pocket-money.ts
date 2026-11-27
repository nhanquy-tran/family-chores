export function pocketMoneyCents(input: {
  points: number;
  rateCents: number;
  capCents?: number | null;
}): number {
  const { points, rateCents, capCents } = input;

  if (!Number.isInteger(points) || points < 0 || points > 100000) {
    throw new RangeError("points must be a whole number from 0 to 100000");
  }
  if (!Number.isInteger(rateCents) || rateCents < 0 || rateCents > 1000) {
    throw new RangeError("rateCents must be a whole number from 0 to 1000");
  }
  if (capCents !== undefined && capCents !== null) {
    if (!Number.isInteger(capCents) || capCents < 0) {
      throw new RangeError("capCents must be a whole number of at least 0");
    }
  }

  const result = points * rateCents;
  if (capCents !== undefined && capCents !== null) {
    return Math.min(result, capCents);
  }
  return result;
}
