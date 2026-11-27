-- Chores: a parent's chores, each with a trimmed title, whole points and an optional kid of the family.

alter table public.kids add constraint kids_id_family_key unique (id, family_id);

create table public.chores (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  title text not null check (title = btrim(title) and char_length(title) between 1 and 60),
  points integer not null check (points between 1 and 100),
  kid_id uuid,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (kid_id, family_id) references public.kids (id, family_id) on delete set null (kid_id)
);

create index chores_family_id_idx on public.chores (family_id);

alter table public.chores enable row level security;

create policy chores_select on public.chores for select to authenticated
  using (family_id = public.current_family_id());
create policy chores_insert on public.chores for insert to authenticated
  with check (family_id = public.current_family_id());
create policy chores_update on public.chores for update to authenticated
  using (family_id = public.current_family_id()) with check (family_id = public.current_family_id());
create policy chores_delete on public.chores for delete to authenticated
  using (family_id = public.current_family_id());
