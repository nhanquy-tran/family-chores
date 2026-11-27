Depends on: #5
Touches: chore-completions, chores, supabase/migrations

# Keep earned points when a chore is deleted

Implements #24.

## Why
Since #5, deleting a chore cascades to its completions, so a parent who deletes a chore silently removes points a kid already earned (and the kid balance, #6, drops). Earned points must survive; a parent retires a chore by making it inactive.

## What changes
- Migration: the `(chore_id, family_id)` foreign key on `public.completions` stops cascading. Deleting a chore that has any completion fails; deleting a chore with none still works.
- Deleting a kid still deletes that kid's completions, and deleting a family still deletes everything in it.
- PGlite tests in `supabase/tests/keep-earned-points.test.ts`.

## Out of scope
- UI (a "deactivate instead of delete" hint), soft delete, archiving completions of deleted kids.
