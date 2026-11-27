Depends on: none
Touches: kid-profiles, database-schema, supabase/migrations

# Kid profiles

Implements #3.

## Why
Chores, completions and balances all belong to a kid. Kids have no accounts (decision 0002): a parent creates a kid profile in their family.

## What changes
- Migration: table `public.kids` with RLS limited to the parent's family and a limit of 8 kids per family.
- PGlite tests in `supabase/tests/kids.test.ts`.

## Out of scope
- UI, kid devices and pairing, chores.
