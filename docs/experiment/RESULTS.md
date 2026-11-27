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

## Running conclusion

_Not enough data yet._
