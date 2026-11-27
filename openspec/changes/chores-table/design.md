# Design

## Data model
- `alter table public.kids add constraint kids_id_family_key unique (id, family_id);` (additive; `id` is already unique, so existing rows always satisfy it).
- `public.chores`:
  - `id uuid primary key default gen_random_uuid()`
  - `family_id uuid not null references public.families (id) on delete cascade`
  - `title text not null check (title = btrim(title) and char_length(title) between 1 and 60)`
  - `points integer not null check (points between 1 and 100)`
  - `kid_id uuid` (null = any kid)
  - `active boolean not null default true`
  - `created_at timestamptz not null default now()`
  - `foreign key (kid_id, family_id) references public.kids (id, family_id) on delete set null (kid_id)`: a kid of another family fails with 23503; deleting a kid clears only `kid_id` (Postgres 15+ column list).
  - index on `family_id`.
- RLS enabled; policies for `authenticated` on select, insert, update and delete with `family_id = public.current_family_id()` in `using` and `with check`. No rights for `anon`.

## Contracts
None outside the database yet. The web app will trim titles with `validateChoreInput` (#1) before inserting; the check rejects untrimmed titles.

## Failure modes
- Kid of another family: 23503. Other family's `family_id`: 42501. Invalid title or points: 23514.
- Deleting the family cascades to its chores.

## Alternatives
A trigger that checks the kid's family: more code than the composite foreign key, and easy to forget on update.

## ADR impact
None.
