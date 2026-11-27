-- Kid profiles: a parent's kids, at most 8 per family. Name and colour are the only kid data.

create table public.kids (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null default public.current_family_id()
    references public.families (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 30),
  colour text not null default 'blue'
    check (colour in ('red','orange','yellow','green','blue','purple')),
  created_at timestamptz not null default now()
);

create index kids_family_id_idx on public.kids (family_id);

alter table public.kids enable row level security;

create policy kids_select on public.kids for select to authenticated
  using (family_id = public.current_family_id());
create policy kids_insert on public.kids for insert to authenticated
  with check (family_id = public.current_family_id());
create policy kids_update on public.kids for update to authenticated
  using (family_id = public.current_family_id()) with check (family_id = public.current_family_id());
create policy kids_delete on public.kids for delete to authenticated
  using (family_id = public.current_family_id());

-- A family has at most 8 kids. Security definer so the count bypasses RLS; the trigger is the
-- only caller, so execute is revoked from the roles.
create function public.enforce_kid_limit() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select count(*) from public.kids where family_id = new.family_id) >= 8 then
    raise exception 'kid limit reached' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke execute on function public.enforce_kid_limit() from public, anon, authenticated;

create trigger enforce_kid_limit
  before insert on public.kids
  for each row execute function public.enforce_kid_limit();
