# supabase

SQL migrations. Tests run every migration in PGlite (`supabase/tests/harness.ts`); there is no hosted database in the experiment yet.

- Never edit an applied migration; add a new one with the `add-migration` skill. CI fails if a new migration is not newer than every migration on main or reuses a version.
- Every table: RLS enabled, policies limited to the parent's family via `public.current_family_id()`.
- `security definer` functions: `set search_path = ''` and `revoke execute ... from public, anon, authenticated`; grant to `service_role` only where the server calls them.
- Migrations must be additive. Dropping or renaming anything needs the owner (`migration-approved`).
- Tests: `createDb()`, `createUser(db, name)` (creates a parent and their family through the sign-up trigger), `attempt(db, { parent: userId } | "anon" | "service", sql, params)`.
