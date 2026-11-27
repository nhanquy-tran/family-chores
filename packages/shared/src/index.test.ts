import { describe, expect, it } from "vitest";
import { APP_NAME, formatPoints } from "./index";

describe("shared basics", () => {
  it("names the app", () => {
    expect(APP_NAME).toBe("Family Chores");
  });

  it("formats points with the right plural", () => {
    expect(formatPoints(1)).toBe("1 point");
    expect(formatPoints(-1)).toBe("-1 point");
    expect(formatPoints(0)).toBe("0 points");
    expect(formatPoints(12)).toBe("12 points");
  });

  it("rejects fractional points", () => {
    expect(() => formatPoints(1.5)).toThrow(RangeError);
  });
});
