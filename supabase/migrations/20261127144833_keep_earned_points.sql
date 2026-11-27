-- Deleting a chore must not silently delete points a kid already earned.
-- Recreate the (chore_id, family_id) foreign key without `on delete cascade`, so
-- deleting a chore with completions fails (NO ACTION, SQLSTATE 23503). NO ACTION is
-- checked at the end of the statement, so deleting a family (which cascades through
-- family_id) still succeeds. Kid and family deletes keep their existing cascades.

alter table public.completions
  drop constraint completions_chore_id_family_id_fkey,
  add constraint completions_chore_id_family_id_fkey
    foreign key (chore_id, family_id) references public.chores (id, family_id);
