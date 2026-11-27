Depends on: #5
Touches: kid-balance, supabase/migrations

# Kid balance

Implements #6.

## Why
Parents and kids want to see each kid's points. Aggregation happens in SQL (platform notes: PostgREST returns at most 1000 rows).

## What changes
- Migration: function `public.kid_balances()` returning one row per kid of the caller's family with the sum of approved completion points.
- PGlite tests in `supabase/tests/kid-balance.test.ts`.

## Out of scope
- Payouts and pocket money (later issue), UI.
