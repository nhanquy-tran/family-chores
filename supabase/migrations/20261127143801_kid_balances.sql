-- Kid balances: one row per kid of the caller's family with the sum of their approved completion points.
-- Security invoker so the RLS of kids and completions limits the result to the caller's family.

create function public.kid_balances()
returns table (kid_id uuid, name text, points bigint)
language sql stable security invoker set search_path = ''
as $$
  select
    k.id as kid_id,
    k.name,
    coalesce(sum(c.points) filter (where c.status = 'approved'), 0)::bigint as points
  from public.kids k
  left join public.completions c on c.kid_id = k.id
  group by k.id, k.name
  order by k.name, k.id;
$$;

revoke execute on function public.kid_balances() from public, anon;
grant execute on function public.kid_balances() to authenticated, service_role;
