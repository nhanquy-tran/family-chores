-- Baseline: one family per parent account, created on first sign-in. RLS limits everything to the parent's family.

create table public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now()
);

create table public.parents (
  user_id uuid primary key references auth.users (id) on delete cascade,
  family_id uuid not null references public.families (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index parents_family_id_idx on public.parents (family_id);

-- Family lookup (security definer avoids RLS recursion on parents).
create function public.current_family_id() returns uuid
language sql stable security definer set search_path = ''
as $$ select family_id from public.parents where user_id = auth.uid() $$;

revoke execute on function public.current_family_id() from public, anon;
grant execute on function public.current_family_id() to authenticated, service_role;

alter table public.families enable row level security;
alter table public.parents enable row level security;

create policy families_select on public.families for select to authenticated
  using (id = public.current_family_id());
create policy families_update on public.families for update to authenticated
  using (id = public.current_family_id()) with check (id = public.current_family_id());

create policy parents_select on public.parents for select to authenticated
  using (family_id = public.current_family_id());

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  new_family_id uuid;
begin
  if not exists (select 1 from public.parents where user_id = new.id) then
    insert into public.families (name)
    values (coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), 'My family'))
    returning id into new_family_id;
    insert into public.parents (user_id, family_id) values (new.id, new_family_id);
  end if;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
