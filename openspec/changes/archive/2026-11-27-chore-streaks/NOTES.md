# Chore streaks — developer notes

## What changed

- `packages/shared/src/streaks.ts`: new `currentStreak(dates: string[], today: string): number`.
  - Parses `YYYY-MM-DD` strings as UTC calendar days (`Date.UTC`), so DST cannot shift a day.
  - Throws `RangeError` for any value in `dates` or `today` that is not a real `YYYY-MM-DD` calendar date.
  - Ignores duplicates (uses a `Set`) and valid dates after `today`.
  - Starts at `today` when present, otherwise at yesterday, and counts back one day at a time.
- `packages/shared/src/index.ts`: re-exports `currentStreak` from `@fc/shared`.

## How each scenario is verified

- `streak including today` — dates {25,26,27} (27 duplicated), today 27 → 3.
- `today not done yet keeps yesterday's streak` — dates {25,26}, today 27 → 2.
- `a gap breaks the streak` — dates {24,25}, today 27 → 0; empty list → 0.
- `streak across a month and year end` — 12-30..01-02 with a future 01-05, today 01-02 → 4.
- `invalid date strings` — `"2026-02-30"` in dates and `"27/11/2026"` as today each throw `RangeError`.

All five tests pass; `npm run check` and `npm run build` pass.

## Test concerns

None.

## Docs to update

None.
