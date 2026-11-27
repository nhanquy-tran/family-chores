# Design

- `formatCents(cents: number): string`: whole cents to a string with two decimals and a dot, no thousands separator: 150 -> "1.50", 5 -> "0.05", 0 -> "0.00", 123456 -> "1234.56". Non-integer or negative input throws `RangeError`. Integer arithmetic only (`Math.floor(c / 100)` and `c % 100` padded), never `toFixed` on a division.
- `weeklySummary({ weekStart: string; kids: { name: string; chores: number; points: number; cents: number }[] }): string`, lines joined with `\n`:
  1. `Week of <weekStart>`
  2. one line per kid, sorted by points descending, then name ascending (`localeCompare`):
     - with chores: `<name>: <chores> chore(s), <points> point(s), <formatCents(cents)>` using "chore"/"point" when the count is 1
     - with 0 chores: `<name>: no chores this week`
  3. `Total: <sum of cents formatted>`
- No kids: only the first and the total line (`Total: 0.00`).

## Data model
None.

## Contracts
New exports `weeklySummary` and `formatCents` from `@fc/shared`.

## Failure modes
`formatCents` throws on invalid cents; `weeklySummary` passes that error through.

## Alternatives
`Intl.NumberFormat`: locale-dependent output would make the text differ per machine; the fixed format is simpler to test.

## ADR impact
Follows decision 0003 (money in integer cents).
