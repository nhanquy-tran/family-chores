# Decisions

| # | Decision | Read it when you touch |
|---|---|---|
| 0001 | Stack: Next.js (apps/web), Supabase Postgres with RLS, shared TypeScript package, Vitest with PGlite for database tests; npm workspaces | dependencies, tooling |
| 0002 | Kids have no accounts: a parent creates a kid profile; a kid's device gets a one-time pairing code that becomes a hashed kid token | kid access, auth |
| 0003 | Points and money are integers (money in cents); a weekly conversion rate per family turns approved points into pocket money | points, money |

The factory experiment's decisions are in `docs/experiment/DECISIONS.md`.
