# Notes: keep-earned-points

## Summary

Added one migration, `supabase/migrations/20261127144833_keep_earned_points.sql`, that drops and
recreates the `completions_chore_id_family_id_fkey` foreign key without `on delete cascade`
(NO ACTION). The constraint name matched the Postgres default name for the composite FK created in
`20261127142815_completions.sql`; dropping it is not flagged as destructive (constraints are
recreatable).

Deleting a chore that has any completion now fails with SQLSTATE 23503 and leaves the chore and its
completions untouched; deleting a chore with no completions still works. Kid and family deletes keep
their existing cascades: `completions.kid_id` still cascades, and `completions.family_id` still
cascades, so deleting a family removes its kids, chores and completions.

## Scenario verification

- **a chore with completions cannot be deleted** — passes: the delete fails with 23503, the approved
  completion keeps `{ points: 5, status: "approved" }`, and setting the chore inactive succeeds.
- **a chore without completions can be deleted** — passes: the delete affects 1 row and the chore no
  longer exists.
- **deleting a kid still removes the kid's completions** — passes: the completion is gone and the
  chore remains with `kid_id = null`.
- **deleting a family still removes everything** — passes: kid, chore and completion are all gone.

## Docs to update

- None. The `chore-completions` and `chores` specs already describe the surrounding behaviour; the new
  requirement is added to the spec delta in this change and will archive to the source of truth.
