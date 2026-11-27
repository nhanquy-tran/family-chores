# Log

Times in UTC+7 (Vietnam).

## 27 Nov 2026

- Owner topped up $20 on DeepSeek and asked Claude to set up the experiment autonomously for ~3 hours.
- Created the repo skeleton: Next.js app (`apps/web`), shared package, Supabase baseline migration (families, parents, sign-up trigger, RLS) with PGlite tests. `npm run check:ci` and `npm run build` green locally.
- Copied and trimmed the FG factory: build, review, router, spec-approved, CI workflows; scripts and their tests; agent prompts (test-writer, developer, debugger, spec-reviewer, spec-writer).
- New: DeepSeek provider switch in the build, token-based cost (`token-cost.mjs`), workflow-enforced protected paths (`protected-paths.mjs`), build dispatches CI and review (no PAT needed).
- Repo created private (`nhanquy-tran/family-chores`, D13); Actions allowed to open PRs (D16); factory labels created. CI green on the first push.
- Backlog issues #1–#8 created (chore validation, pocket money, kid profiles, chores table, completions and approval, kid balance, streaks, weekly summary).
- Specs written on the desktop and merged through the spec gate: #1 (PR #9), #2 (#10), #7 (#11), #3 (#12), #8 (#13), #4 (#14). Spec eval caught a wrong `Touches` line twice (a capability not yet on main); fixed before merge.
- Dry-run build of #1 before the secret existed: change found, DeepSeek endpoint and models set, stopped at the test writer for lack of a key and flagged the issue as designed. Issue reset to `ready`. Cost: $0.
- Specs for #5 (PR #15) and #6 (#16) merged too: all 8 backlog issues are `ready`.
- Waiting for `DEEPSEEK_API_KEY` (SETUP.md); a background watcher on the desktop starts the build as soon as it appears. Build order: #1 (smoke test) → #2 → #7 → #8 → #3 → #4 → #5 → #6.
- Watcher stopped after 3 hours: `DEEPSEEK_API_KEY` was never added, so no DeepSeek build has run yet. Next step: owner adds the secret (SETUP.md), then build #1 is dispatched.
- Owner added `DEEPSEEK_API_KEY` and `CLAUDE_API_KEY`. Build #1 on deepseek-v4-pro: every gate green first pass, no debugger, 5 min, $0.17 for the build agents.
- Review did not run at first: claude-code-action rejects runs dispatched by `github-actions` (fixed with `allowed_bots`). Then the Claude reviewer failed at once with 0 tokens (bad key or no credit); added `FACTORY_REVIEW_PROVIDER` and set it to `deepseek` (D17). The DeepSeek review found nothing (0/0/0), $0.07. The verdict script failed closed (status `error`) while there was no review, as intended.
- Gate (Claude): merged PR #17. DeepSeek spend so far ≈ $0.24.
- Progress page: FG dashboard with `?repo=nhanquy-tran/family-chores` (D18).
- Owner fixed the Claude key; `FACTORY_REVIEW_PROVIDER` deleted, so the reviewer is Claude Sonnet again (D17 reversed). First Claude review will be on build #2's PR.
- Found while re-testing: when the review step failed, the verdict step mirrored the previous verdict comment onto the PR. Fixed: the verdict is `error` unless the review step succeeded.
- Build #2 (pocket money, PR #18) on deepseek-v4-pro: every gate green first pass, no debugger, 4 min, $0.13 for the build agents (test writer $0.078, developer $0.055).
- The Claude review of PR #18 failed again at once with 0 tokens; the `CLAUDE_API_KEY` secret still shows its first upload time (13:28), so the repo likely still has the old key. The review status is `error` (fails closed), so PR #18 is held unmerged until the owner either re-uploads the key or chooses the DeepSeek reviewer.
- Owner re-uploaded `CLAUDE_API_KEY`; the Claude Sonnet review of PR #18 worked (0/0/0, $0.07, 5 turns). Gate (Claude): merged PR #18. DeepSeek spend ≈ $0.37. Next: #7 (streaks).
- Build #7 (streaks, PR #19): gates green first pass, no debugger, 3 min, $0.12 build agents; Claude review 0/0/0 ($0.06). Gate (Claude): merged. DeepSeek spend ≈ $0.49. Next: #8.
- Build #8 (weekly summary, PR #20): gates green first pass, no debugger, 3 min, $0.11; Claude review 0/0/1 (low, outside spec). Gate (Claude): merged. All 4 pure-function items done. DeepSeek spend ≈ $0.60. Next: #3 (kid profiles, first migration).
- Build #3 (kid profiles, first migration, PR #21): gates green first pass, no debugger, 8 min, $0.25; Claude review 0/0/2 (lows: design.md missing a default; kid-limit race under concurrency, left as follow-up). Gate (Claude): merged. DeepSeek spend ≈ $0.85. Next: #4 (chores table).
- Build #4 (chores table, PR #22): gates green first pass, no debugger, 6 min, $0.20; Claude review 0/0/1. Gate (Claude): merged. DeepSeek spend ≈ $1.05. Next: #5 (completions and approval).
- Build #5 (completions and approval, PR #23): gates green first pass, no debugger, 9 min, $0.27; Claude review 0/0/1. The low (chore delete cascades away earned points) traces to Claude's own spec, not to DeepSeek; follow-up issue opened. Gate (Claude): merged. DeepSeek spend ≈ $1.32. Next: #6 (kid balance).
- Build #6 (kid balance, PR #26): gates green first pass, no debugger, 9 min, $0.31 (metrics, peak prices); Claude review 0/0/0. Gate (Claude): merged. All 8 backlog items done. Spec for #24 (keep earned points) written by Claude and merged (PR #25); owner asked for it to be built after #6.
- Build #24 (keep earned points, PR #27): gates green first pass, no debugger, 5 min, $0.19 (peak); Claude review 0/0/1. Gate (Claude): merged. Backlog done: 9 items, all first try. Real DeepSeek spend ≈ $0.94 (console $0.69 after 7 items + off-peak estimate for #6 and #24). Conclusion in RESULTS.md. No more Family Chores builds planned; .github/ handed to the PathFinder session for time-aware costing and a balance-based budget stop.
