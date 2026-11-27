# Results

Filled in after each build. Cost columns are `cost_usd` from the `factory-metrics` comments, priced at DeepSeek **peak** rates (an upper bound; DECISIONS.md D6). Every build ran off-peak, so the real bill is about half: see "Real cost" below.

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
| #24 keep earned points (PR #27) | S (FK change) | deepseek-v4-pro | yes | yes | no | 0/0/1 (Claude Sonnet) | 0 | $0.19 (TW 23 turns, dev 34) | $0.09 | 5 | Spec written by Claude after the gate found a spec gap in #5; NO ACTION design built exactly |

## Real cost (DeepSeek console)

| | Metrics (peak prices) | Real (console) |
|---|---|---|
| After #1–#5 and #7–#8 (7 items, plus 1 DeepSeek review) | $1.32 | **$0.69** (227 requests, 5.66M tokens on v4-pro, balance $19.30; read by the PathFinder session) |
| #6 and #24 | $0.50 | $0.21 (console difference) |
| **All 9 items** | **$1.82** | **$0.90** (console after #24: 305 requests, 8.35M tokens, balance $19.09) |

Why the gap: `token-cost.mjs` uses peak prices, and DeepSeek's peak is only 01:00–04:00 and 06:00–10:00 UTC on weekdays. All builds ran at about 13:30–14:50 UTC, which is off-peak. Since D19 the script prices by time of day, so new metrics match the bill.

Claude Sonnet reviews (8, on the Claude Console): about $0.64 in total, $0.06–0.11 each.

## Conclusion (27 Nov 2026, 9 items)

| | FG (Claude Sonnet, 37 items) | Family Chores (DeepSeek v4-pro build, Sonnet review) |
|---|---|---|
| Build agents per item | ≈ $0.88 | **≈ $0.10 real** ($0.20 at peak prices) |
| Review per item | ≈ $0.11 | ≈ $0.08 |
| Gates green on the first try | often needed the debugger or gate fixes | **9/9**, debugger never ran |
| Review high/medium findings | — | **0** (6 lows, none needing a fix in the build) |
| Gate fixes by Claude | — | **0** code fixes; 1 spec gap found by the gate and fixed with a new item (#24) |
| Turns (test writer / developer) | 35 / 46 | 19–37 / 22–52 (median ≈ 22 / 31) |
| Wall time per build | — | 3–9 min |

**What this shows.** On a small, well-specified app with the FG stack, DeepSeek v4-pro behind the Claude Code harness built every item first try: pure functions, three RLS migrations, a trigger state machine and an FK change. It cost about **a ninth** of Sonnet's build cost. The code was also good: hardened security-definer triggers, a composite FK that keeps rows in one family, and NO ACTION used correctly.

**What it does not show yet.**
- These items were smaller and better specified than many FG items. The specs were written by Claude, and that is where the one real defect came from (#5's cascade).
- No item touched a UI, a browser extension or an existing large codebase.
- There were no failures, so the debugger path on DeepSeek is untested.
- One run per item: no variance data.

**Setup problems found (fixed):**
1. claude-code-action rejects runs dispatched by `github-actions`, so `allowed_bots` is needed.
2. A wrong Claude key fails in 0.2 s with no message.
3. The verdict step re-used an old verdict when the review didn't run. Fixed to fail closed.
4. Peak-price costing overstated spend by 2×.

**Next steps worth trying:**
- Rebuild 2–3 items with `FACTORY_BUILD_PROVIDER=anthropic` for a like-for-like control.
- Try `deepseek-flash` on the same items.
- Give it a UI item and a deliberately vague spec to see where it breaks.
