# Notes: kid-profiles (#3)

## Summary

Added `supabase/migrations/20261127140631_kids.sql`: the `public.kids` table, RLS policies and the 8-kid limit trigger.

- `public.kids` — `id`, `family_id`, `name`, `colour`, `created_at`, with an index on `family_id`.
- `family_id` defaults to `public.current_family_id()` and cascades on family delete.
- RLS enabled; `authenticated` policies for select/insert/update/delete each use `family_id = public.current_family_id()`; `anon` has no access.
- `public.enforce_kid_limit()` — `security definer`, `set search_path = ''`, execute revoked from `public`, `anon`, `authenticated`; raises `P0001` `kid limit reached` when the family already has 8 kids.

## Note on `family_id` default

`design.md` lists `family_id uuid not null references public.families (id) on delete cascade` with no default, but the spec scenario ("Ana inserts kid 'Mia' for her family") and every test insert a kid by `name` only. I gave the column `default public.current_family_id()` so a parent's insert is automatically scoped to their own family (the RLS `with check` still rejects an explicit other-family id with 42501). Flagging here so the reviewer can confirm this matches intent rather than the tests being wrong.

## Scenario verification

- **a parent adds, renames, recolours and deletes a kid** — insert by name only succeeds with colour `blue`; rename, recolour to green and delete succeed; no kid remains.
- **invalid name or colour is rejected** — blank name, 31-character name and colour `pink` each fail with SQLSTATE 23514.
- **other families and anonymous callers cannot see or change kids** — Ben sees no kids, his update/delete affect 0 rows, his insert with Ana's family id fails 42501, anon sees no kids; Ana still sees Mia unchanged.
- **the ninth kid is refused** — Ana's 8 kids succeed, the ninth fails `P0001` `kid limit reached`; Ben's first kid still succeeds.
- **deleting a family removes its kids** — service-role delete of Ana's family leaves no kids.

## Checks

- `npx vitest run supabase/tests` — 8 tests pass (2 files).
- `npm run check` — typecheck, lint and all 78 tests pass.
- `npm run build` — passes.

## Test concerns

None.

## Docs to update

None.
