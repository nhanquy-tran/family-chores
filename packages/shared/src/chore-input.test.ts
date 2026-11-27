import { describe, expect, it } from "vitest";
import { validateChoreInput } from "./chore-input";

describe("validateChoreInput", () => {
  it("valid chore with a kid", () => {
    const result = validateChoreInput({
      title: "  Feed the cat ",
      points: 5,
      kidId: "3f2b8c1e-9d4a-4f6b-8a2c-1e5d7f9b0a3c",
      extra: 1,
    });

    // Trimmed title, kept points and kid id, and no `extra` copied through.
    expect(result).toEqual({
      ok: true,
      chore: {
        title: "Feed the cat",
        points: 5,
        kidId: "3f2b8c1e-9d4a-4f6b-8a2c-1e5d7f9b0a3c",
      },
    });
  });

  it("valid chore for any kid", () => {
    // No kidId and an explicit null kidId both mean any kid.
    expect(validateChoreInput({ title: "Dishes", points: 100 })).toEqual({
      ok: true,
      chore: { title: "Dishes", points: 100, kidId: null },
    });

    expect(validateChoreInput({ title: "x", points: 1, kidId: null })).toEqual({
      ok: true,
      chore: { title: "x", points: 1, kidId: null },
    });
  });

  it("title out of range", () => {
    const titleMessage = "Title must be 1 to 60 characters";

    // Blank after trimming, 61 characters, and a non-string title are all title errors.
    expect(validateChoreInput({ title: "   ", points: 5 })).toEqual({
      ok: false,
      errors: { title: titleMessage },
    });

    expect(validateChoreInput({ title: "a".repeat(61), points: 5 })).toEqual({
      ok: false,
      errors: { title: titleMessage },
    });

    expect(validateChoreInput({ title: 7, points: 5 })).toEqual({
      ok: false,
      errors: { title: titleMessage },
    });
  });

  it("points out of range", () => {
    const pointsMessage = "Points must be a whole number from 1 to 100";

    // 0, 101, 2.5, NaN and the numeric string "5" are all points errors.
    for (const points of [0, 101, 2.5, NaN, "5"]) {
      expect(validateChoreInput({ title: "Dishes", points })).toEqual({
        ok: false,
        errors: { points: pointsMessage },
      });
    }
  });

  it("invalid kid id", () => {
    expect(
      validateChoreInput({ title: "Dishes", points: 5, kidId: "kid-1" }),
    ).toEqual({
      ok: false,
      errors: { kidId: "Kid must be a valid id" },
    });
  });

  it("all errors together", () => {
    expect(validateChoreInput({ title: "", points: -1, kidId: 42 })).toEqual({
      ok: false,
      errors: {
        title: "Title must be 1 to 60 characters",
        points: "Points must be a whole number from 1 to 100",
        kidId: "Kid must be a valid id",
      },
    });

    // A non-object input reports the title and points messages only.
    expect(validateChoreInput("not an object")).toEqual({
      ok: false,
      errors: {
        title: "Title must be 1 to 60 characters",
        points: "Points must be a whole number from 1 to 100",
      },
    });
  });
});
