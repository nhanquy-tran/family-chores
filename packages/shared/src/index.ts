export * from "./chore-input";
export * from "./pocket-money";
export * from "./streaks";
export * from "./weekly-summary";

export const APP_NAME = "Family Chores";

export function formatPoints(points: number): string {
  if (!Number.isInteger(points)) throw new RangeError("points must be a whole number");
  return `${points} ${Math.abs(points) === 1 ? "point" : "points"}`;
}
