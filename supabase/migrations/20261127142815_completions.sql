-- Chore completions: a kid marks a chore done (the server inserts), a parent approves or rejects.
-- Only approved completions earn points; the points are copied from the chore at completion time.

alter table public.chores add constraint chores_id_family_key unique (id, family_id);

create table public.completions (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  chore_id uuid not null,
  kid_id uuid not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  points integer not null check (points between 1 and 100),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  foreign key (chore_id, family_id) references public.chores (id, family_id) on delete cascade,
  foreign key (kid_id, family_id) references public.kids (id, family_id) on delete cascade,
  check ((status = 'pending') = (decided_at is null))
);

create index completions_family_id_idx on public.completions (family_id);
create unique index completions_one_pending_per_chore_kid on public.completions (chore_id, kid_id)
  where status = 'pending';

-- The server inserts completions for kids; the trigger takes the points from the chore at that
-- moment and forces the row to start pending with no decision. Security definer so it can read
-- the chore regardless of who is inserting.
create function public.completion_before_insert() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_points integer;
  v_active boolean;
  v_kid_id uuid;
begin
  select points, active, kid_id into v_points, v_active, v_kid_id
    from public.chores
   where id = new.chore_id and family_id = new.family_id;

  if not found then
    raise exception 'chore is not in this family' using errcode = '23503';
  end if;

  if not v_active then
    raise exception 'chore is not active' using errcode = 'P0001';
  end if;

  if v_kid_id is not null and v_kid_id <> new.kid_id then
    raise exception 'chore is for another kid' using errcode = 'P0001';
  end if;

  new.status := 'pending';
  new.decided_at := null;
  new.points := v_points;

  return new;
end;
$$;

revoke execute on function public.completion_before_insert() from public, anon, authenticated;

create trigger completion_before_insert
  before insert on public.completions
  for each row execute function public.completion_before_insert();

-- A parent may only move a pending completion to approved or rejected, and only once.
create function public.completion_before_update() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.status <> 'pending' then
    raise exception 'completion already decided' using errcode = 'P0001';
  end if;

  if new.status not in ('approved', 'rejected') then
    raise exception 'only the status can change' using errcode = 'P0001';
  end if;

  if new.id is distinct from old.id
     or new.family_id is distinct from old.family_id
     or new.chore_id is distinct from old.chore_id
     or new.kid_id is distinct from old.kid_id
     or new.points is distinct from old.points
     or new.created_at is distinct from old.created_at
     or new.decided_at is distinct from old.decided_at then
    raise exception 'only the status can change' using errcode = 'P0001';
  end if;

  new.decided_at := now();

  return new;
end;
$$;

revoke execute on function public.completion_before_update() from public, anon, authenticated;

create trigger completion_before_update
  before update on public.completions
  for each row execute function public.completion_before_update();

alter table public.completions enable row level security;

create policy completions_select on public.completions for select to authenticated
  using (family_id = public.current_family_id());
create policy completions_update on public.completions for update to authenticated
  using (family_id = public.current_family_id()) with check (family_id = public.current_family_id());
