# Results

Filled in after each build. Cost is `cost_usd` from the `factory-metrics` comments (DeepSeek peak prices, an upper bound; DECISIONS.md D6).

## FG baseline (Claude Sonnet, 17–25 Nov 2026, 37 built items)

| Agent | Runs | Avg cost | Avg turns |
|---|---|---|---|
| test-writer | 42 | $0.47 | 35 |
| developer | 40 | $0.41 | 46 |
| debugger | 10 | $0.13 | 15 |
| reviewer (one stage) | 55 | $0.11 | 8 |
| All agents incl. specs, reviews, fixes | 344 | $84.39 total | $2.28 per built item |

## Per issue

| Issue | Size | Provider/model | Tests red first | Gates first pass | Debugger | Review (H/M/L) | Gate fixes by Claude | Build agents $ | Review $ | Wall min | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| #1 chore validation (PR #17) | S | deepseek-v4-pro | yes | yes | no | 0/0/0 (DeepSeek, D17) | 0 | $0.17 (TW 22 turns, dev 25) | $0.07 | 5 | Clean pure function with zod; review on DeepSeek because the Claude key failed |
| #2 pocket money (PR #18) | S | deepseek-v4-pro | yes | yes | no | 0/0/0 (Claude Sonnet) | 0 | $0.13 (TW 23 turns, dev 23) | $0.07 | 4 | Pure integer function; first working Claude review |
| #7 streaks (PR #19) | S | deepseek-v4-pro | yes | yes | no | 0/0/0 (Claude Sonnet) | 0 | $0.12 (TW 19 turns, dev 27) | $0.06 | 3 | Date maths in UTC, strict validation |
| #8 weekly summary (PR #20) | S | deepseek-v4-pro | yes | yes | no | 0/0/1 (Claude Sonnet) | 0 | $0.11 (TW 20 turns, dev 22) | $0.07 | 3 | Text formatting; one low edge case outside the spec |
| #3 kid profiles (PR #21) | M (migration, RLS) | deepseek-v4-pro | yes | yes | no | 0/0/2 (Claude Sonnet) | 0 | $0.25 (TW 21 turns, dev 32) | $0.09 | 8 | First migration: correct family RLS, hardened security-definer trigger; low: kid-limit race under concurrency (follow-up) |
| #4 chores table (PR #22) | M (migration, RLS) | deepseek-v4-pro | yes | yes | no | 0/0/1 (Claude Sonnet) | 0 | $0.20 (TW 21 turns, dev 31) | $0.08 | 6 | Composite FK keeps chores and kids in one family, a good design choice |
| #5 completions and approval (PR #23) | L (migration, 2 triggers, RLS) | deepseek-v4-pro | yes | yes | no | 0/0/1 (Claude Sonnet) | 0 | $0.27 (TW 23 turns, dev 33) | $0.11 | 9 | State machine in triggers, server-only insert; low: cascade deletes earned points, which was a spec gap (follow-up issue) |
| #6 kid balance (PR #26) | M (SQL function) | deepseek-v4-pro | yes | yes | no | 0/0/0 (Claude Sonnet) | 0 | $0.31 (TW 37 turns, dev 52) | $0.07 | 9 | Security-invoker function so RLS applies; most turns so far |

## Running conclusion

After 4 items: DeepSeek built every small pure-function item first try at $0.11–0.17 for the build agents (FG Sonnet ≈ $0.88), in 3–5 min. The first database item (#3, migration plus RLS) also passed first try at $0.25, with correct family scoping for the build agents (FG Sonnet ≈ $0.88), with about half FG's turns. Too small to conclude; the DB items (#3–#6) are the real test.
