import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

describe("kids", () => {
  it("a parent adds, renames, recolours and deletes a kid", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");

    const insert = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.kids (name) values ($1) returning id, name, colour",
      ["Mia"],
    );
    expect(insert.ok).toBe(true);
    if (!insert.ok) return;
    const kidId = insert.rows[0].id;
    // The default colour is blue until the parent picks one.
    expect(insert.rows[0].colour).toBe("blue");

    const rename = await attempt(
      db,
      { parent: ana.userId },
      "update public.kids set name = $1 where id = $2",
      ["Mia B", kidId],
    );
    expect(rename.ok).toBe(true);

    const recolour = await attempt(
      db,
      { parent: ana.userId },
      "update public.kids set colour = $1 where id = $2",
      ["green", kidId],
    );
    expect(recolour.ok).toBe(true);

    const remove = await attempt(db, { parent: ana.userId }, "delete from public.kids where id = $1", [kidId]);
    expect(remove.ok).toBe(true);

    const remaining = await attempt(db, { parent: ana.userId }, "select id from public.kids");
    expect(remaining.ok && remaining.rows).toEqual([]);
  });

  it("invalid name or colour is rejected", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");

    const blank = await attempt(db, { parent: ana.userId }, "insert into public.kids (name) values ($1)", ["   "]);
    expect(blank.ok).toBe(false);
    if (!blank.ok) expect(blank.code).toBe("23514");

    const tooLong = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.kids (name) values ($1)",
      ["a".repeat(31)],
    );
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) expect(tooLong.code).toBe("23514");

    const badColour = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.kids (name, colour) values ($1, $2)",
      ["Mia", "pink"],
    );
    expect(badColour.ok).toBe(false);
    if (!badColour.ok) expect(badColour.code).toBe("23514");
  });

  it("other families and anonymous callers cannot see or change kids", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");
    const ben = await createUser(db, "Ben");

    const insert = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.kids (name) values ($1) returning id",
      ["Mia"],
    );
    expect(insert.ok).toBe(true);
    if (!insert.ok) return;
    const miaId = insert.rows[0].id;

    const benSelect = await attempt(db, { parent: ben.userId }, "select id from public.kids");
    expect(benSelect.ok && benSelect.rows).toEqual([]);

    const benUpdate = await attempt(
      db,
      { parent: ben.userId },
      "update public.kids set name = 'Hacked' where id = $1",
      [miaId],
    );
    expect(benUpdate.ok).toBe(true);
    if (benUpdate.ok) expect(benUpdate.affected).toBe(0);

    const benDelete = await attempt(db, { parent: ben.userId }, "delete from public.kids where id = $1", [miaId]);
    expect(benDelete.ok).toBe(true);
    if (benDelete.ok) expect(benDelete.affected).toBe(0);

    const benInsert = await attempt(
      db,
      { parent: ben.userId },
      "insert into public.kids (family_id, name) values ($1, $2)",
      [ana.familyId, "Eve"],
    );
    expect(benInsert.ok).toBe(false);
    if (!benInsert.ok) expect(benInsert.code).toBe("42501");

    const anonSelect = await attempt(db, "anon", "select id from public.kids");
    expect(anonSelect.ok && anonSelect.rows).toEqual([]);

    const anaSelect = await attempt(
      db,
      { parent: ana.userId },
      "select name from public.kids where id = $1",
      [miaId],
    );
    expect(anaSelect.ok && anaSelect.rows).toEqual([{ name: "Mia" }]);
  });

  it("the ninth kid is refused", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");
    const ben = await createUser(db, "Ben");

    for (let i = 1; i <= 8; i++) {
      const insert = await attempt(db, { parent: ana.userId }, "insert into public.kids (name) values ($1)", [
        `Kid ${i}`,
      ]);
      expect(insert.ok).toBe(true);
    }

    const ninth = await attempt(db, { parent: ana.userId }, "insert into public.kids (name) values ($1)", ["Kid 9"]);
    expect(ninth.ok).toBe(false);
    if (!ninth.ok) {
      expect(ninth.code).toBe("P0001");
      expect(ninth.message).toContain("kid limit reached");
    }

    // Ana's full family must not block another family from adding its first kid.
    const benInsert = await attempt(db, { parent: ben.userId }, "insert into public.kids (name) values ($1)", [
      "Benny",
    ]);
    expect(benInsert.ok).toBe(true);
  });

  it("deleting a family removes its kids", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");

    const insert = await attempt(db, { parent: ana.userId }, "insert into public.kids (name) values ($1)", ["Mia"]);
    expect(insert.ok).toBe(true);

    const removeFamily = await attempt(db, "service", "delete from public.families where id = $1", [ana.familyId]);
    expect(removeFamily.ok).toBe(true);

    // Service role bypasses RLS, so an empty result proves the cascade deleted the row.
    const remaining = await attempt(db, "service", "select id from public.kids");
    expect(remaining.ok && remaining.rows).toEqual([]);
  });
});
