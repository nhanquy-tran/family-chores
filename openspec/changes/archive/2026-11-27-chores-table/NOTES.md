# Notes — chores-table

## What changed

New migration `supabase/migrations/20261127141738_chores.sql` (version 20261127141738, newer than the latest on main `20261127140631_kids.sql`):

- `public.kids` gains a unique `(id, family_id)` constraint (`kids_id_family_key`), additive since `id` is already the primary key.
- `public.chores` with `id`, `family_id` (FK → `families` on delete cascade), `title` (trimmed, 1–60 chars), `points` (1–100), `kid_id` (nullable), `active` (default true), `created_at`.
- Composite foreign key `(kid_id, family_id) → kids (id, family_id) on delete set null (kid_id)`, so a chore's kid must be in the chore's family and deleting a kid clears only `kid_id`.
- Index on `family_id`.
- RLS enabled with select/insert/update/delete policies for `authenticated` scoped to `public.current_family_id()`; no rights for `anon`.

## How each scenario is verified

`supabase/tests/chores.test.ts` (5 tests, all pass):

- **a parent creates, edits and deletes a chore** — insert returns `active = true`, update sets points/active, delete affects 1 row, table empty afterwards.
- **invalid title or points are rejected** — `""`, `" Dishes"`, 61-char title, points 0 and 101 each fail with SQLSTATE 23514 via the check constraints.
- **other families and anonymous callers cannot see or change chores** — Ben sees none, his update/delete affect 0 rows, his insert with Ana's family id fails 42501, anon select returns none.
- **a kid of another family is rejected** — composite FK rejects with 23503.
- **deleting a kid keeps the chore for any kid** — `on delete set null (kid_id)` leaves the chore with `kid_id = null`.

## Test concerns

None.

## Docs to update

None (database-only change; the web app already trims titles with `validateChoreInput` from #1, per the design).
