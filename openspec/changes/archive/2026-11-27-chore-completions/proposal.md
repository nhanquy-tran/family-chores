Depends on: #4
Touches: chore-completions, supabase/migrations

# Chore completions and approval

Implements #5.

## Why
A kid marks a chore done; a parent approves or rejects it. Only approved completions earn points (input for the balance, #6).

## What changes
- Migration: table `public.completions`, a unique `(id, family_id)` key on `public.chores`, triggers that take the points from the chore and guard status changes, RLS.
- PGlite tests in `supabase/tests/completions.test.ts`.

## Out of scope
- Kid devices (the server inserts completions with the service role for now), UI, undoing a decision.
