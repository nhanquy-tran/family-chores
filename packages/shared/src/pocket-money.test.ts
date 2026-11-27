import { describe, expect, it } from "vitest";
import { pocketMoneyCents } from "./pocket-money";

function expectRangeErrorNaming(field: string, fn: () => unknown): void {
  let caught: unknown;
  try {
    fn();
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(RangeError);
  expect((caught as Error).message).toContain(field);
}

describe("pocketMoneyCents", () => {
  it("conversion without a cap", () => {
    // 37 points * 25 cents = 925 cents
    expect(pocketMoneyCents({ points: 37, rateCents: 25 })).toBe(925);
    // 0 points * 25 cents = 0 cents
    expect(pocketMoneyCents({ points: 0, rateCents: 25 })).toBe(0);
  });

  it("conversion with a cap", () => {
    // 37 * 25 = 925, limited to the 500 cap
    expect(pocketMoneyCents({ points: 37, rateCents: 25, capCents: 500 })).toBe(
      500,
    );
    // 10 * 25 = 250, under the 500 cap
    expect(pocketMoneyCents({ points: 10, rateCents: 25, capCents: 500 })).toBe(
      250,
    );
    // 10 * 0 = 0, and a null cap means no cap
    expect(pocketMoneyCents({ points: 10, rateCents: 0, capCents: null })).toBe(
      0,
    );
  });

  it("invalid points, rate or cap", () => {
    // Points below 0, fractional, and above 100000 are all rejected.
    for (const points of [-1, 1.5, 100001]) {
      expectRangeErrorNaming("points", () =>
        pocketMoneyCents({ points, rateCents: 25 }),
      );
    }

    // Rate above 1000 and fractional are rejected.
    for (const rateCents of [1001, 2.5]) {
      expectRangeErrorNaming("rateCents", () =>
        pocketMoneyCents({ points: 1, rateCents }),
      );
    }

    // Cap below 0 and fractional are rejected.
    for (const capCents of [-1, 0.5]) {
      expectRangeErrorNaming("capCents", () =>
        pocketMoneyCents({ points: 1, rateCents: 25, capCents }),
      );
    }
  });
});
