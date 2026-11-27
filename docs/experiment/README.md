# Experiment: the AI factory on DeepSeek

**Question:** can the Family Guardian (FG) factory build a similar small app when its build agents run on a cheaper non-Anthropic model (DeepSeek), with specs and the merge gate still done by Claude on the desktop? At what cost and with how much human help?

**Started:** 27 Nov 2026. **Planned length:** about 2 weeks, 10–15 issues. **Budget:** $20 DeepSeek top-up (stop at $15, DECISIONS.md D15).

## How it runs

```
Desktop (Claude Code, subscription)            GitHub Actions
-----------------------------------            ----------------------------------------------
issue  ->  spec PR (spec/<n>, label spec)
merge spec PR  ------------------------------>  Factory 2: issue gets `ready`
label `build-now`  -------------------------->  Factory 0 router -> Factory 3 build
                                                  test writer (DeepSeek)  -> tests must fail
                                                  developer (DeepSeek)    -> gates:
                                                    tests not weakened, protected files untouched,
                                                    npm run check:ci + build, same tests pass
                                                  debugger (DeepSeek) only if a gate fails
                                                  PR with evidence, then dispatches CI and
                                                  Factory 4 review (Claude Sonnet, or DeepSeek)
gate: read evidence + review, merge  <-------  PR
```

## What we measure (per issue, in RESULTS.md)

| Metric | Source | FG baseline (Claude Sonnet) |
|---|---|---|
| First-pass gates green (no debugger, no gate fix) | PR evidence table | see RESULTS.md |
| Debugger needed | evidence "Debugger needed" | |
| Gate fixes by Claude on the desktop (count, minutes) | `Gate (Claude):` comments | |
| Review verdict (high/medium findings) | review comment | |
| Agent cost per item (USD) | `factory-metrics` comments, `cost_source: tokens` | $2.28 per item all-in, build agents ≈ $0.88 |
| Turns per agent | metrics comments | test writer 35, developer 46 (FG averages) |
| Wall time per build | evidence table | |

## Files

- [DECISIONS.md](DECISIONS.md): every setup and gate decision, with how to reverse it.
- [SETUP.md](SETUP.md): what the owner has to do (secrets) and how to run a build.
- [RESULTS.md](RESULTS.md): per-issue results and the running conclusion.
- [LOG.md](LOG.md): what happened when.
