## 1. Tests
- [ ] 1.1 Tests for every scenario in `supabase/tests/keep-earned-points.test.ts` (use `createDb`, `createUser`, `attempt` from `supabase/tests/harness.ts`; insert completions and delete families as `"service"`)

## 2. Migration
- [ ] 2.1 New migration (use the `add-migration` skill; timestamp at build time) that recreates `completions_chore_id_family_id_fkey` without `on delete cascade`, in one `alter table` statement
- [ ] 2.2 Run `npm run check` and fix all failures
