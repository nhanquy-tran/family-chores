# Design

- `pocketMoneyCents({ points: number; rateCents: number; capCents?: number | null }): number`.
- Result = `points * rateCents`, then `Math.min(result, capCents)` when a cap is given (`null` or `undefined` means no cap).
- Inputs must be whole numbers: `points >= 0`, `0 <= rateCents <= 1000`, `capCents >= 0`. Anything else throws `RangeError` with a message naming the field (`points`, `rateCents` or `capCents`).
- `points * rateCents` stays far below `Number.MAX_SAFE_INTEGER` for any realistic week; `points` above 100000 is rejected to keep it that way.

## Data model
None.

## Contracts
New export `pocketMoneyCents` from `@fc/shared`.

## Failure modes
Invalid input throws `RangeError`; callers validate rates when they are stored, so this only fires on a programming error.

## Alternatives
Return an error object instead of throwing: rejected, invalid input here is a bug, not user input.

## ADR impact
Follows decision 0003.
