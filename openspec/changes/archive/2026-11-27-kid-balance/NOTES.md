# Notes: kid-balance (#6)

## What changed

New migration `supabase/migrations/20261127143801_kid_balances.sql` adds a single read function:

```sql
public.kid_balances() returns table (kid_id uuid, name text, points bigint)
language sql stable security invoker set search_path = ''
```

It left-joins `public.kids` to `public.completions`, sums `points` with a `filter (where status = 'approved')`, and coalesces to `0` for kids with no approved completions. Rows are ordered by `name`, then `kid_id`. Because it is `security invoker`, the RLS policies on `kids` and `completions` (each limited to `public.current_family_id()`) restrict the result to the caller's own family. `execute` is revoked from `public` and `anon` and granted to `authenticated` and `service_role`.

No new table, no new dependency, no ADR impact.

## How each scenario is verified

- **Balances count only approved completions** (`supabase/tests/kid-balance.test.ts`): Ana has Mia and Leo; Mia has 5+3 approved, 5 pending, 3 rejected; Leo none. `kid_balances()` returns `[{Leo, 0}, {Mia, 8}]` in name order. Passes.
- **Another family and an anonymous caller**: Ben (second family) sees only his kid Zoe with 0 points; the anonymous call fails with SQLSTATE `42501` (execute revoked). Passes.

## Test concerns

None. The tests match the spec scenarios and pass unchanged.

## Docs to update

None in this change. The experiment `RESULTS.md` entry for #6 is recorded by the workflow after merge, as with #4 and #5.

## Checks

- `npx vitest run supabase/tests/kid-balance.test.ts` — 2 passed.
- `npm run check` — typecheck, lint, 89 unit tests pass (19 files).
- `npm run build` — Next.js production build succeeds.
- Migration version `20261127143801` is newer than the latest on main (`20261127142815`) and non-destructive (`create function` + `revoke`/`grant` only; no `drop`/`truncate`/`delete`/`rename`/`alter column type`). The `check-migrations.sh` script itself could not be run in this sandbox (needs approval), so I verified its version, uniqueness and destructive-SQL checks manually.
