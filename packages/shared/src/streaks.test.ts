import { describe, expect, it } from "vitest";
import { currentStreak } from "./streaks";

describe("currentStreak", () => {
  it("streak including today", () => {
    // Set {25,26,27}; walking back from 27: 27, 26, 25 => 3.
    expect(
      currentStreak(
        ["2026-11-25", "2026-11-27", "2026-11-26", "2026-11-27"],
        "2026-11-27",
      ),
    ).toBe(3);
  });

  it("today not done yet keeps yesterday's streak", () => {
    // Today 27 is absent, so start at 26: 26, 25 => 2.
    expect(currentStreak(["2026-11-25", "2026-11-26"], "2026-11-27")).toBe(2);
  });

  it("a gap breaks the streak", () => {
    // Yesterday 26 is absent for the first list, so the streak is 0.
    expect(currentStreak(["2026-11-24", "2026-11-25"], "2026-11-27")).toBe(0);
    // An empty list has no days at all, so the streak is 0.
    expect(currentStreak([], "2026-11-27")).toBe(0);
  });

  it("streak across a month and year end", () => {
    // The future date 2027-01-05 is ignored; from 2027-01-02 back: 01-02, 01-01, 12-31, 12-30 => 4.
    expect(
      currentStreak(
        ["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-05"],
        "2027-01-02",
      ),
    ).toBe(4);
  });

  it("invalid date strings", () => {
    // 2026-02-30 is not a real calendar date, so the dates throw a RangeError.
    expect(() => currentStreak(["2026-02-30"], "2026-11-27")).toThrow(
      RangeError,
    );
    // "27/11/2026" is not YYYY-MM-DD, so the today value throws a RangeError.
    expect(() => currentStreak(["2026-11-27"], "27/11/2026")).toThrow(
      RangeError,
    );
  });
});
