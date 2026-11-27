import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

describe("keep earned points", () => {
  it("a chore with completions cannot be deleted", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");

    const mia = await attempt(db, { parent: ana.userId }, "insert into public.kids (name) values ($1) returning id", [
      "Mia",
    ]);
    expect(mia.ok).toBe(true);
    if (!mia.ok) return;
    const miaId = mia.rows[0].id as string;

    const dishes = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3) returning id",
      [ana.familyId, "Dishes", 5],
    );
    expect(dishes.ok).toBe(true);
    if (!dishes.ok) return;
    const dishesId = dishes.rows[0].id as string;

    // An approved completion of "Dishes" by Mia, worth the chore's 5 points.
    const completion = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3) returning id",
      [ana.familyId, dishesId, miaId],
    );
    expect(completion.ok).toBe(true);
    if (!completion.ok) return;
    const completionId = completion.rows[0].id as string;

    const approve = await attempt(
      db,
      { parent: ana.userId },
      "update public.completions set status = 'approved' where id = $1",
      [completionId],
    );
    expect(approve.ok).toBe(true);

    // Ana deletes "Dishes": it must fail and leave the chore and its completion unchanged.
    const remove = await attempt(db, { parent: ana.userId }, "delete from public.chores where id = $1", [dishesId]);
    expect(remove.ok).toBe(false);
    if (!remove.ok) expect(remove.code).toBe("23503");

    // She makes the chore inactive instead, which succeeds.
    const deactivate = await attempt(
      db,
      { parent: ana.userId },
      "update public.chores set active = false where id = $1 returning active",
      [dishesId],
    );
    expect(deactivate.ok).toBe(true);

    // The approved completion still has its 5 points.
    const still = await attempt(
      db,
      { parent: ana.userId },
      "select points, status from public.completions where id = $1",
      [completionId],
    );
    expect(still.ok).toBe(true);
    if (still.ok) expect(still.rows).toEqual([{ points: 5, status: "approved" }]);
  });

  it("a chore without completions can be deleted", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");

    const bins = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3) returning id",
      [ana.familyId, "Bins", 5],
    );
    expect(bins.ok).toBe(true);
    if (!bins.ok) return;
    const binsId = bins.rows[0].id as string;

    const remove = await attempt(db, { parent: ana.userId }, "delete from public.chores where id = $1", [binsId]);
    expect(remove.ok).toBe(true);
    if (remove.ok) expect(remove.affected).toBe(1);

    const remaining = await attempt(
      db,
      { parent: ana.userId },
      "select id from public.chores where id = $1",
      [binsId],
    );
    expect(remaining.ok && remaining.rows).toEqual([]);
  });

  it("deleting a kid still removes the kid's completions", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");

    const mia = await attempt(db, { parent: ana.userId }, "insert into public.kids (name) values ($1) returning id", [
      "Mia",
    ]);
    expect(mia.ok).toBe(true);
    if (!mia.ok) return;
    const miaId = mia.rows[0].id as string;

    const dishes = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points, kid_id) values ($1, $2, $3, $4) returning id",
      [ana.familyId, "Dishes", 5, miaId],
    );
    expect(dishes.ok).toBe(true);
    if (!dishes.ok) return;
    const dishesId = dishes.rows[0].id as string;

    const completion = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3) returning id",
      [ana.familyId, dishesId, miaId],
    );
    expect(completion.ok).toBe(true);
    if (!completion.ok) return;
    const completionId = completion.rows[0].id as string;

    const approve = await attempt(
      db,
      { parent: ana.userId },
      "update public.completions set status = 'approved' where id = $1",
      [completionId],
    );
    expect(approve.ok).toBe(true);

    const remove = await attempt(db, { parent: ana.userId }, "delete from public.kids where id = $1", [miaId]);
    expect(remove.ok).toBe(true);

    const completions = await attempt(db, "service", "select id from public.completions where kid_id = $1", [miaId]);
    expect(completions.ok && completions.rows).toEqual([]);

    const chore = await attempt(
      db,
      { parent: ana.userId },
      "select id, kid_id from public.chores where id = $1",
      [dishesId],
    );
    expect(chore.ok).toBe(true);
    if (chore.ok) expect(chore.rows).toEqual([{ id: dishesId, kid_id: null }]);
  });

  it("deleting a family still removes everything", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");

    const mia = await attempt(db, { parent: ana.userId }, "insert into public.kids (name) values ($1) returning id", [
      "Mia",
    ]);
    expect(mia.ok).toBe(true);
    if (!mia.ok) return;
    const miaId = mia.rows[0].id as string;

    const dishes = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points, kid_id) values ($1, $2, $3, $4) returning id",
      [ana.familyId, "Dishes", 5, miaId],
    );
    expect(dishes.ok).toBe(true);
    if (!dishes.ok) return;
    const dishesId = dishes.rows[0].id as string;

    const completion = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3) returning id",
      [ana.familyId, dishesId, miaId],
    );
    expect(completion.ok).toBe(true);
    if (!completion.ok) return;
    const completionId = completion.rows[0].id as string;

    const approve = await attempt(
      db,
      { parent: ana.userId },
      "update public.completions set status = 'approved' where id = $1",
      [completionId],
    );
    expect(approve.ok).toBe(true);

    // The service role deletes the whole family.
    const remove = await attempt(db, "service", "delete from public.families where id = $1", [ana.familyId]);
    expect(remove.ok).toBe(true);

    const kids = await attempt(db, "service", "select id from public.kids where id = $1", [miaId]);
    expect(kids.ok && kids.rows).toEqual([]);
    const chores = await attempt(db, "service", "select id from public.chores where id = $1", [dishesId]);
    expect(chores.ok && chores.rows).toEqual([]);
    const completions = await attempt(db, "service", "select id from public.completions where id = $1", [
      completionId,
    ]);
    expect(completions.ok && completions.rows).toEqual([]);
  });
});
