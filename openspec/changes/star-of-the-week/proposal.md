Depends on: none
Touches: weekly-summary

# Star of the week

Implements #30.

## Why
Parents want to name one kid as the star of the week in the family chat.

## What changes
- New function `starOfTheWeek(kids)` in `packages/shared/src/weekly-summary.ts`, exported from `@fc/shared` through the existing re-export.

## Out of scope
- Showing it anywhere, changing `weeklySummary`'s text, loading data.
