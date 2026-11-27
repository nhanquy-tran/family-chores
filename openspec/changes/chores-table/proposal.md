Depends on: #1, #3
Touches: chores, kid-profiles, supabase/migrations

# Chores table

Implements #4.

## Why
Parents keep a list of chores. The database enforces the same rules as the shared chore input validation (#1) and keeps chores inside the family.

## What changes
- Migration: table `public.chores`, a unique `(id, family_id)` key on `public.kids` so a chore's kid must belong to the chore's family, RLS limited to the parent's family.
- PGlite tests in `supabase/tests/chores.test.ts`.

## Out of scope
- UI, completions (#5), recurrence.
