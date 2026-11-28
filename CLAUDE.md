# Family Chores: agent instructions

Chores and pocket money for families: parents create chores, kids mark them done, parents approve, approved chores earn points, points become pocket money. A Next.js dashboard plus Supabase. Built by the AI factory as an **experiment** (docs/experiment/README.md): build agents run on DeepSeek, specs and the merge gate are Claude.

## Where things are

| What | Where |
|---|---|
| Current behaviour (source of truth) | `openspec/specs/<capability>/spec.md` |
| Work in progress | `openspec/changes/<name>/` (proposal, design, tasks, delta specs, NOTES) |
| Platform facts that caused bugs before | `docs/platform-notes.md` (always read) |
| Decisions | `docs/decisions/README.md` |
| Area rules | `apps/web/CLAUDE.md`, `supabase/CLAUDE.md` |
| Experiment (goal, decisions, setup, results) | `docs/experiment/` |
| The AI factory (workflows, gates, agent prompts) | [nhanquy-tran/ai-factory](https://github.com/nhanquy-tran/ai-factory) at the version in `.factory/config.yml`; app settings in `.factory/config.yml`, app rules per agent in `.factory/overlay/`. Run `npm run factory:core` to get the prompts locally in `.factory/core/`. |

## Commands

- `npm install` at the root (npm workspaces)
- `npm run check`: typecheck + lint + unit tests. Must pass before you finish.
- `npm run build`: builds the web app
- `npx vitest run <file>`: run one test file

## Rules

1. **Privacy**: store only what a spec names. Kids have no accounts and no email; a kid is a name and an optional avatar colour. No location, photos or free-text messages from kids.
2. **Security**: RLS on every table, limited to the parent's family. Kid devices use a hashed kid token, never a raw one. Never commit secrets; `.env.example` holds names only.
3. **Test-first**: tests for each scenario come before the implementation. Never delete or weaken tests written by the test writer.
4. **Money is integers**: points and pocket money are whole numbers (cents for money). No floating point for money.
5. **Simplicity**: no new service, library or infrastructure without a reason recorded in `docs/decisions/`.
6. TypeScript strict, no `any`. Comments only for complex code.

## Definition of done

All scenarios tested, `npm run check` and `npm run build` pass, tasks ticked, NOTES.md written.
