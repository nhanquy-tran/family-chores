Depends on: #2
Touches: weekly-summary, packages/shared/src/index.ts

# Weekly summary text

Implements #8.

## Why
Parents want a short text of the week to read or paste into the family chat.

## What changes
- New module `packages/shared/src/weekly-summary.ts` exporting `weeklySummary({ weekStart, kids })` and `formatCents(cents)`.
- Re-exported from `packages/shared/src/index.ts`.

## Out of scope
- Loading the data, sending anything, currencies (amounts have no currency symbol).
