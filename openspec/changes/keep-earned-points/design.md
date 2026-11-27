# Design

## Data model
One migration, one statement, so the swap is atomic:

```sql
alter table public.completions
  drop constraint completions_chore_id_family_id_fkey,
  add constraint completions_chore_id_family_id_fkey
    foreign key (chore_id, family_id) references public.chores (id, family_id);
```

- The constraint name is Postgres's default name for the unnamed composite foreign key created in #5 (`20261127142815_completions.sql`). The developer checks it against `pg_constraint` in the PGlite test database and uses the real name if it differs.
- No `on delete` clause means `NO ACTION`, on purpose, not `RESTRICT`: `NO ACTION` is checked at the end of the statement, so deleting a family (which cascades to chores and to completions through `family_id`) still succeeds; `RESTRICT` is checked per row and could fail midway through that cascade.
- Unchanged: `completions.kid_id` keeps `on delete cascade`; `chores.kid_id` keeps `on delete set null (kid_id)`; `completions.family_id` keeps `on delete cascade`.
- No data is changed or removed; the constraint is recreated with the same columns.

## Contracts
None outside the database. A parent deleting a chore with completions now gets SQLSTATE 23503 (foreign key violation); clients should offer "make inactive" instead.

## Failure modes
- Delete of a chore with any completion (pending, approved or rejected): 23503, nothing deleted.
- Delete of a chore without completions: succeeds.
- Delete of a kid: their completions are deleted, their assigned chores become "any kid" (as before).
- Delete of a family by the service role: kids, chores and completions all go.

## Alternatives
- `on delete restrict`: rejected, it can break the family-delete cascade (see above).
- Soft delete (`deleted_at` on chores): more moving parts (every query filters it) for the same result as `active = false`, which already exists.
- Block only when approved completions exist and cascade pending or rejected ones: more rules for little gain; a parent can still make the chore inactive.

## ADR impact
None. Follows decision 0003 (integer money): earned points stay a sum of approved completions.
