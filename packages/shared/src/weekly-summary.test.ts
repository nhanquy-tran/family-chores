import { describe, expect, it } from "vitest";
import { formatCents, starOfTheWeek, weeklySummary } from "./weekly-summary";

describe("formatCents", () => {
  it("formatting cents", () => {
    // 150 -> floor(150 / 100) = 1, 150 % 100 = 50 -> "1.50"
    expect(formatCents(150)).toBe("1.50");
    // 5 -> floor(5 / 100) = 0, 5 % 100 = 5 -> "0.05"
    expect(formatCents(5)).toBe("0.05");
    // 0 -> floor(0 / 100) = 0, 0 % 100 = 0 -> "0.00"
    expect(formatCents(0)).toBe("0.00");
    // 123456 -> floor(123456 / 100) = 1234, 123456 % 100 = 56 -> "1234.56"
    expect(formatCents(123456)).toBe("1234.56");
  });

  it("invalid cents", () => {
    expect(() => formatCents(-1)).toThrow(RangeError);
    expect(() => formatCents(1.5)).toThrow(RangeError);
  });
});

describe("weeklySummary", () => {
  it("summary of a week", () => {
    const summary = weeklySummary({
      weekStart: "2026-11-23",
      kids: [
        { name: "Mia", chores: 4, points: 20, cents: 500 },
        { name: "Ben", chores: 1, points: 1, cents: 25 },
        { name: "Ava", chores: 2, points: 20, cents: 500 },
        { name: "Leo", chores: 0, points: 0, cents: 0 },
      ],
    });

    // Ava and Mia tie at 20 points, so name ascending puts Ava first;
    // total = 500 + 25 + 500 + 0 = 1025 cents -> "10.25"
    expect(summary).toBe(
      [
        "Week of 2026-11-23",
        "Ava: 2 chores, 20 points, 5.00",
        "Mia: 4 chores, 20 points, 5.00",
        "Ben: 1 chore, 1 point, 0.25",
        "Leo: no chores this week",
        "Total: 10.25",
      ].join("\n"),
    );
  });

  it("a week without kids", () => {
    const summary = weeklySummary({ weekStart: "2026-11-23", kids: [] });
    expect(summary).toBe(["Week of 2026-11-23", "Total: 0.00"].join("\n"));
  });
});

describe("starOfTheWeek", () => {
  it("one kid has the most points", () => {
    // Mia has 12, the largest of {5, 12, 3}
    expect(
      starOfTheWeek([
        { name: "Ben", points: 5 },
        { name: "Mia", points: 12 },
        { name: "Leo", points: 3 },
      ]),
    ).toBe("Mia");
  });

  it("a tie is broken by name", () => {
    const kids = [
      { name: "Mia", points: 20 },
      { name: "Ava", points: 20 },
    ];

    // Tie at 20 points; "Ava" < "Mia" by localeCompare, so Ava wins
    expect(starOfTheWeek(kids)).toBe("Ava");
    // No in-place sort: the input list is still Mia then Ava
    expect(kids).toEqual([
      { name: "Mia", points: 20 },
      { name: "Ava", points: 20 },
    ]);
  });

  it("nobody earned points", () => {
    // Empty list -> null
    expect(starOfTheWeek([])).toBeNull();
    // No kid has more than 0 points -> null
    expect(
      starOfTheWeek([
        { name: "Ben", points: 0 },
        { name: "Mia", points: 0 },
      ]),
    ).toBeNull();
  });
});
