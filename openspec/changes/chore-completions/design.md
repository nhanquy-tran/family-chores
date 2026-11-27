# Design

## Data model
- `alter table public.chores add constraint chores_id_family_key unique (id, family_id);` (additive).
- `public.completions`:
  - `id uuid primary key default gen_random_uuid()`
  - `family_id uuid not null references public.families (id) on delete cascade`
  - `chore_id uuid not null`, `foreign key (chore_id, family_id) references public.chores (id, family_id) on delete cascade`
  - `kid_id uuid not null`, `foreign key (kid_id, family_id) references public.kids (id, family_id) on delete cascade`
  - `status text not null default 'pending' check (status in ('pending','approved','rejected'))`
  - `points integer not null check (points between 1 and 100)`
  - `created_at timestamptz not null default now()`, `decided_at timestamptz`
  - `check ((status = 'pending') = (decided_at is null))`
  - partial unique index on `(chore_id, kid_id) where status = 'pending'`; index on `family_id`.
- Insert trigger `public.completion_before_insert()` (security definer, `set search_path = ''`, execute revoked from public, anon, authenticated): forces `status = 'pending'`, `decided_at = null`, copies `points` from the chore (ignoring any given value), and raises P0001 `chore is not active` for an inactive chore and P0001 `chore is for another kid` when the chore has a kid that is not `kid_id`.
- Update trigger `public.completion_before_update()` (same hardening): only `status` may change, only from `pending` to `approved` or `rejected`; it sets `decided_at = now()`. Anything else raises P0001 `completion already decided` (old status not pending) or P0001 `only the status can change`.
- RLS enabled. `authenticated`: select and update with `family_id = public.current_family_id()`; no insert or delete. `anon`: nothing. The service role inserts.

## Contracts
None outside the database yet.

## Failure modes
- Second pending completion for the same chore and kid: 23505.
- Kid or chore of another family: 23503.
- Deleting a chore or kid deletes its completions; deleting the family cascades.

## Alternatives
A `decide_completion()` RPC instead of updates guarded by a trigger: also fine, but the trigger keeps plain PostgREST updates safe too.

## ADR impact
Follows decision 0002 (kids act through the server, no accounts).
