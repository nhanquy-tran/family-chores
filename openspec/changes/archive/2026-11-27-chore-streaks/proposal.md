Depends on: none
Touches: chore-streaks, packages/shared/src/index.ts

# Chore streaks

Implements #7.

## Why
A streak of days with an approved chore motivates kids. The rule about "today" must be the same everywhere.

## What changes
- New module `packages/shared/src/streaks.ts` exporting `currentStreak(dates: string[], today: string): number`.
- Re-exported from `packages/shared/src/index.ts`.

## Out of scope
- Loading dates from the database, timezones (callers pass dates already in the family's timezone), longest-ever streak.
