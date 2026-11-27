Depends on: none
Touches: pocket-money, packages/shared/src/index.ts

# Pocket money conversion

Implements #2.

## Why
Approved points become weekly pocket money (decision 0003). The conversion must be exact and shared.

## What changes
- New module `packages/shared/src/pocket-money.ts` exporting `pocketMoneyCents({ points, rateCents, capCents })`.
- Re-exported from `packages/shared/src/index.ts`.

## Out of scope
- Storing rates or payouts, currencies, formatting money for display (#8).
