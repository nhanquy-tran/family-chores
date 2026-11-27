# Notes: weekly-summary-text (#8)

## Summary

Implemented the weekly summary text module in `packages/shared/src/weekly-summary.ts` and re-exported it from `packages/shared/src/index.ts`.

- `formatCents(cents)` — whole, non-negative cents to `units.dd` using integer arithmetic only (`Math.floor(cents / 100)` + `cents % 100` padded to two digits). Throws `RangeError` for negative or non-integer cents.
- `weeklySummary({ weekStart, kids })` — a `Week of <weekStart>` line, one line per kid sorted by points descending then name ascending (`localeCompare`), using singular `chore`/`point` for a count of 1, `no chores this week` for a kid with 0 chores, and a `Total: <formatCents(sum)>` line. No kids yields just the week and `Total: 0.00`.

## Scenario verification

- **formatting cents** — covered by `formatCents` test (150, 5, 0, 123456 → "1.50", "0.05", "0.00", "1234.56").
- **invalid cents** — covered by `formatCents` test (-1 and 1.5 throw `RangeError`).
- **summary of a week** — covered by `weeklySummary` test (Ava/Mia tie at 20 points resolves name-ascending, Leo with 0 chores, total 1025 → "10.25").
- **a week without kids** — covered by `weeklySummary` test.

## Checks

- `npm run check` — typecheck, lint and all 73 tests pass.
- `npm run build` — passes.

## Docs to update

None.

## Test concerns

None.
