import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

describe("chores", () => {
  it("a parent creates, edits and deletes a chore", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");

    const mia = await attempt(db, { parent: ana.userId }, "insert into public.kids (name) values ($1) returning id", [
      "Mia",
    ]);
    expect(mia.ok).toBe(true);
    if (!mia.ok) return;
    const miaId = mia.rows[0].id as string;

    const insert = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points, kid_id) values ($1, $2, $3, $4) returning id, title, points, kid_id, active",
      [ana.familyId, "Feed the cat", 5, miaId],
    );
    expect(insert.ok).toBe(true);
    if (!insert.ok) return;
    const choreId = insert.rows[0].id as string;
    // A chore starts active so it shows up for the kid straight away.
    expect(insert.rows[0].active).toBe(true);

    const update = await attempt(
      db,
      { parent: ana.userId },
      "update public.chores set points = 10, active = false where id = $1 returning points, active",
      [choreId],
    );
    expect(update.ok).toBe(true);
    if (update.ok) expect(update.rows[0]).toEqual({ points: 10, active: false });

    const remove = await attempt(db, { parent: ana.userId }, "delete from public.chores where id = $1", [choreId]);
    expect(remove.ok).toBe(true);
    if (remove.ok) expect(remove.affected).toBe(1);

    const remaining = await attempt(db, { parent: ana.userId }, "select id from public.chores");
    expect(remaining.ok && remaining.rows).toEqual([]);
  });

  it("invalid title or points are rejected", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");

    const empty = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3)",
      [ana.familyId, "", 5],
    );
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.code).toBe("23514");

    const untrimmed = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3)",
      [ana.familyId, " Dishes", 5],
    );
    expect(untrimmed.ok).toBe(false);
    if (!untrimmed.ok) expect(untrimmed.code).toBe("23514");

    const tooLong = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3)",
      [ana.familyId, "a".repeat(61), 5],
    );
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) expect(tooLong.code).toBe("23514");

    const zero = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3)",
      [ana.familyId, "Dishes", 0],
    );
    expect(zero.ok).toBe(false);
    if (!zero.ok) expect(zero.code).toBe("23514");

    const tooMany = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3)",
      [ana.familyId, "Dishes", 101],
    );
    expect(tooMany.ok).toBe(false);
    if (!tooMany.ok) expect(tooMany.code).toBe("23514");
  });

  it("other families and anonymous callers cannot see or change chores", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");
    const ben = await createUser(db, "Ben");

    const insert = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3) returning id",
      [ana.familyId, "Dishes", 10],
    );
    expect(insert.ok).toBe(true);
    if (!insert.ok) return;
    const choreId = insert.rows[0].id as string;

    const benSelect = await attempt(db, { parent: ben.userId }, "select id from public.chores");
    expect(benSelect.ok && benSelect.rows).toEqual([]);

    const benUpdate = await attempt(
      db,
      { parent: ben.userId },
      "update public.chores set title = 'Hacked' where id = $1",
      [choreId],
    );
    expect(benUpdate.ok).toBe(true);
    if (benUpdate.ok) expect(benUpdate.affected).toBe(0);

    const benDelete = await attempt(db, { parent: ben.userId }, "delete from public.chores where id = $1", [choreId]);
    expect(benDelete.ok).toBe(true);
    if (benDelete.ok) expect(benDelete.affected).toBe(0);

    const benInsert = await attempt(
      db,
      { parent: ben.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3)",
      [ana.familyId, "Eve's chore", 5],
    );
    expect(benInsert.ok).toBe(false);
    if (!benInsert.ok) expect(benInsert.code).toBe("42501");

    const anonSelect = await attempt(db, "anon", "select id from public.chores");
    expect(anonSelect.ok && anonSelect.rows).toEqual([]);
  });

  it("a kid of another family is rejected", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");
    const ben = await createUser(db, "Ben");

    const leo = await attempt(db, { parent: ben.userId }, "insert into public.kids (name) values ($1) returning id", [
      "Leo",
    ]);
    expect(leo.ok).toBe(true);
    if (!leo.ok) return;
    const leoId = leo.rows[0].id as string;

    const insert = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points, kid_id) values ($1, $2, $3, $4)",
      [ana.familyId, "Walk the dog", 5, leoId],
    );
    expect(insert.ok).toBe(false);
    if (!insert.ok) expect(insert.code).toBe("23503");
  });

  it("deleting a kid keeps the chore for any kid", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");

    const mia = await attempt(db, { parent: ana.userId }, "insert into public.kids (name) values ($1) returning id", [
      "Mia",
    ]);
    expect(mia.ok).toBe(true);
    if (!mia.ok) return;
    const miaId = mia.rows[0].id as string;

    const chore = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points, kid_id) values ($1, $2, $3, $4) returning id",
      [ana.familyId, "Dishes", 10, miaId],
    );
    expect(chore.ok).toBe(true);
    if (!chore.ok) return;
    const choreId = chore.rows[0].id as string;

    const remove = await attempt(db, { parent: ana.userId }, "delete from public.kids where id = $1", [miaId]);
    expect(remove.ok).toBe(true);

    // Deleting the kid clears only kid_id, so the chore stays for any kid.
    const remaining = await attempt(
      db,
      { parent: ana.userId },
      "select id, kid_id from public.chores where id = $1",
      [choreId],
    );
    expect(remaining.ok).toBe(true);
    if (remaining.ok) expect(remaining.rows).toEqual([{ id: choreId, kid_id: null }]);
  });
});
