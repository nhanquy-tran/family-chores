# Design

## Data model
`public.kids`:
- `id uuid primary key default gen_random_uuid()`
- `family_id uuid not null references public.families (id) on delete cascade`
- `name text not null check (char_length(btrim(name)) between 1 and 30)`
- `colour text not null default 'blue' check (colour in ('red','orange','yellow','green','blue','purple'))`
- `created_at timestamptz not null default now()`
- index on `family_id`.
- RLS enabled. Policies for `authenticated`: select, insert, update, delete, each `using`/`with check` `family_id = public.current_family_id()`. No rights for `anon`.
- Kid limit: a `before insert` trigger function `public.enforce_kid_limit()` (security definer, `set search_path = ''`, execute revoked from public, anon, authenticated) raises with SQLSTATE `P0001` and message `kid limit reached` when the family already has 8 kids.
- Existing rows: none (new table).

## Contracts
None outside the database yet.

## Failure modes
- Insert or update for another family's `family_id` fails the RLS `with check` (SQLSTATE `42501`).
- Ninth kid: `P0001` `kid limit reached`.
- Deleting a family deletes its kids (cascade).

## Alternatives
Enforce the limit in the web app only: simpler but bypassable through the API; the trigger is a few lines.

## ADR impact
Follows decision 0002 (kids have no accounts). Name and colour are the only kid data (CLAUDE.md privacy rule).
