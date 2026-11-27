# Notes

## Summary

Implemented `pocketMoneyCents` in `packages/shared/src/pocket-money.ts` and re-exported it from `packages/shared/src/index.ts`.

What changed:
- `pocketMoneyCents({ points, rateCents, capCents? })` returns `points * rateCents`, limited to `capCents` when a cap is given (`null`/`undefined` means no cap).
- Inputs must be whole numbers: `points` 0–100000, `rateCents` 0–1000, `capCents` (when given) >= 0. Anything else throws a `RangeError` whose message names the offending field.

Scenario verification (all in `packages/shared/src/pocket-money.test.ts`):
- "conversion without a cap": 37×25 → 925, 0×25 → 0. Passes.
- "conversion with a cap": 37×25 capped to 500, 10×25 → 250, 10×0 with `null` cap → 0. Passes.
- "invalid points, rate or cap": -1/1.5/100001 points, 1001/2.5 rate, -1/0.5 cap each throw a `RangeError` naming the field. Passes.

## Docs to update

None.

## Test concerns

None.
