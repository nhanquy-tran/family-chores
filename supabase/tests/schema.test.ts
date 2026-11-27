import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

describe("families and parents", () => {
  it("first sign-in creates a family named after the parent", async () => {
    const db = await createDb();
    const { userId, familyId } = await createUser(db, "Ana");
    expect(familyId).not.toBe("");
    const res = await attempt(db, { parent: userId }, "select name from public.families");
    expect(res.ok && res.rows).toEqual([{ name: "Ana" }]);
  });

  it("a parent sees only their own family", async () => {
    const db = await createDb();
    const a = await createUser(db, "Ana");
    await createUser(db, "Ben");
    const res = await attempt(db, { parent: a.userId }, "select id from public.families");
    expect(res.ok && res.rows).toEqual([{ id: a.familyId }]);
  });

  it("anonymous callers see no families", async () => {
    const db = await createDb();
    await createUser(db, "Ana");
    const res = await attempt(db, "anon", "select id from public.families");
    expect(res.ok ? res.rows : []).toEqual([]);
  });
});
