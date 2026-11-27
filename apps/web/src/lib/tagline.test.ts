import { expect, it } from "vitest";
import { tagline } from "./tagline";

it("describes the app in one sentence", () => {
  expect(tagline()).toMatch(/points/);
});
