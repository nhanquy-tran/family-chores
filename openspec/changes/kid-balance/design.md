# Design

## Data model
No new table. Function:
```
public.kid_balances() returns table (kid_id uuid, name text, points bigint)
language sql stable security invoker set search_path = ''
```
- Left join `public.kids` to `public.completions` on `kid_id`; `points` is the sum of `completions.points` where `status = 'approved'`, `0` when none (`coalesce`). One row per kid, ordered by `name`, then `kid_id`.
- `security invoker` so the RLS of `kids` and `completions` limits the result to the caller's family.
- `revoke execute on function public.kid_balances() from public, anon; grant execute on function public.kid_balances() to authenticated, service_role;`

## Contracts
RPC `kid_balances` for the web app later.

## Failure modes
An anonymous caller cannot execute it (42501). A parent of another family gets only their own kids.

## Alternatives
A view: equivalent, but a function with explicit grants keeps the anonymous role out without relying on view security options.

## ADR impact
None.
