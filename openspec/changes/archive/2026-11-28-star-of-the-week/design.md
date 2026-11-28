# Design

- `starOfTheWeek(kids: { name: string; points: number }[]): string | null` in `packages/shared/src/weekly-summary.ts`.
- Returns the name of the kid with the most points; on a tie, the name that sorts first with `localeCompare`.
- Returns `null` when the list is empty or no kid has more than 0 points.
- Does not change the input array (no in-place sort).

## Data model
None.

## Contracts
New export `starOfTheWeek` from `@fc/shared` (the index already re-exports `./weekly-summary`).

## Failure modes
None: the function is pure and total over its input type.

## ADR impact
None.
