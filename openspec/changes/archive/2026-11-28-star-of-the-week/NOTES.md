# Notes

## Summary

Implemented `starOfTheWeek(kids)` in `packages/shared/src/weekly-summary.ts`. It returns the name of the kid with the most points, breaking ties by name ascending (`localeCompare`), and returns `null` when the list is empty or no kid has more than 0 points. It copies the candidates before sorting, so the input array is never mutated.

The tests in `packages/shared/src/weekly-summary.test.ts` already existed (written by the test writer) and were already importing `starOfTheWeek` from `./weekly-summary`; the export already existed in the index (`export * from "./weekly-summary"`), so no export wiring was needed.

## How each scenario is verified

- **One kid has the most points**: `starOfTheWeek([Ben 5, Mia 12, Leo 3])` → `"Mia"` — passed.
- **A tie is broken by name**: `starOfTheWeek([Mia 20, Ava 20])` → `"Ava"`, and the input list is asserted unchanged (`toEqual` Mia then Ava) — passed.
- **Nobody earned points**: empty list → `null`; Ben 0 and Mia 0 → `null` — passed.

## Checks

- `npm run check`: typecheck + lint + tests all pass (12 files, 48 tests).
- `npm run build`: passes.

## Test concerns

None.

## Docs to update

None.
