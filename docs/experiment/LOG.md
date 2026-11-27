# Log

Times in UTC+7 (Vietnam).

## 27 Nov 2026

- Owner topped up $20 on DeepSeek and asked Claude to set up the experiment autonomously for ~3 hours.
- Created the repo skeleton: Next.js app (`apps/web`), shared package, Supabase baseline migration (families, parents, sign-up trigger, RLS) with PGlite tests. `npm run check:ci` and `npm run build` green locally.
- Copied and trimmed the FG factory: build, review, router, spec-approved, CI workflows; scripts and their tests; agent prompts (test-writer, developer, debugger, spec-reviewer, spec-writer).
- New: DeepSeek provider switch in the build, token-based cost (`token-cost.mjs`), workflow-enforced protected paths (`protected-paths.mjs`), build dispatches CI and review (no PAT needed).
