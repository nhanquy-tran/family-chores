## 1. Tests
- [x] 1.1 Tests for every scenario in `supabase/tests/completions.test.ts` (use `createDb`, `createUser`, `attempt` from `supabase/tests/harness.ts`; insert completions as `"service"`)

## 2. Migration
- [x] 2.1 New migration (use the `add-migration` skill; timestamp at build time): `chores_id_family_key`, `completions` table, indexes, both triggers, RLS policies
- [x] 2.2 Run `npm run check` and fix all failures
