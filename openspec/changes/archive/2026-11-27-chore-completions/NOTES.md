# NOTES — chore-completions

## Summary

Added migration `supabase/migrations/20261127142815_completions.sql`:

- `chores_id_family_key` unique constraint on `public.chores (id, family_id)` (additive; mirrors `kids_id_family_key`).
- `public.completions` with the columns, checks and FKs from the design, plus a family index and a partial unique index enforcing one pending completion per (chore, kid).
- `completion_before_insert()` (security definer, `set search_path = ''`, execute revoked from public/anon/authenticated): copies the chore's points, forces `status = 'pending'` / `decided_at = null`, and raises P0001 `chore is not active` / `chore is for another kid`; a chore not in the family raises 23503.
- `completion_before_update()` (same hardening): only a pending completion may move to `approved`/`rejected`, which sets `decided_at = now()`; otherwise P0001 `completion already decided` or `only the status can change`.
- RLS enabled with `authenticated` select + update policies on `family_id = current_family_id()`; no insert/delete policy, so only the service role inserts.

## Scenario verification

- **a completion takes the chore's points**: service insert with `points 99, status 'approved'` is stored as pending, `decided_at null`, points 5; changing the chore to 8 leaves the completion at 5. Passes.
- **invalid completions are rejected**: inactive chore → P0001 `chore is not active`; Leo's chore by Mia → P0001 `chore is for another kid`; second pending "Dishes" by Mia → 23505 (partial unique index); Ana's own insert → 42501 (no insert policy). Passes.
- **a parent approves and cannot change the decision**: approve sets `decided_at`; re-deciding → P0001 `completion already decided`; changing points on another pending → P0001 `only the status can change`. Passes.
- **other families cannot see or decide**: Ben selects none, his update affects 0 rows, anon selects none, completion stays pending for Ana. Passes.

`npm run check` (typecheck + lint + 87 tests) and `npm run build` both pass.

## Test concerns

None.

## Docs to update

None.
