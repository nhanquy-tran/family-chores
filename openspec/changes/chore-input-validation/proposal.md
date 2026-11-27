Depends on: none
Touches: chore-input, packages/shared/src/index.ts

# Chore input validation

Implements #1.

## Why
Parents create chores with a title, a points value and optionally a kid. The web app and the database layer must apply the same rules, so the rule lives once in `packages/shared`.

## What changes
- New module `packages/shared/src/chore-input.ts` exporting `validateChoreInput(input: unknown)`.
- It returns `{ ok: true, chore: { title, points, kidId } }` with the title trimmed and `kidId` `null` when absent, or `{ ok: false, errors: { title?, points?, kidId? } }` with one readable message per invalid field.
- Re-exported from `packages/shared/src/index.ts`.

## Out of scope
- Storing chores (#4), any UI, recurrence or schedules.
