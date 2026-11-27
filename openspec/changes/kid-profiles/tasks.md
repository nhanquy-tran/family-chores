## 1. Tests
- [ ] 1.1 Tests for every scenario in `supabase/tests/kids.test.ts` (use `createDb`, `createUser`, `attempt` from `supabase/tests/harness.ts`)

## 2. Migration
- [ ] 2.1 New migration (use the `add-migration` skill; timestamp at build time) with the `kids` table, RLS policies and the kid-limit trigger
- [ ] 2.2 Run `npm run check` and fix all failures
