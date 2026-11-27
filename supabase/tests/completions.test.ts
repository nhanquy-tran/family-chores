import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

describe("completions", () => {
  it("a completion takes the chore's points", async () => {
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

    // Insert with points 99 and status "approved"; the insert trigger overrides both.
    const completion = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id, points, status) values ($1, $2, $3, $4, $5) returning id, status, points, decided_at",
      [ana.familyId, dishesId, miaId, 99, "approved"],
    );
    expect(completion.ok).toBe(true);
    if (!completion.ok) return;
    const completionId = completion.rows[0].id as string;

    // Ana then changes the chore to 8 points.
    const change = await attempt(db, { parent: ana.userId }, "update public.chores set points = $1 where id = $2", [
      8,
      dishesId,
    ]);
    expect(change.ok).toBe(true);

    // The completion is pending with no decision time and keeps the original 5 points.
    const stored = await attempt(
      db,
      "service",
      "select status, points, decided_at from public.completions where id = $1",
      [completionId],
    );
    expect(stored.ok).toBe(true);
    if (stored.ok) expect(stored.rows).toEqual([{ status: "pending", points: 5, decided_at: null }]);
  });

  it("invalid completions are rejected", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");

    const mia = await attempt(db, { parent: ana.userId }, "insert into public.kids (name) values ($1) returning id", [
      "Mia",
    ]);
    expect(mia.ok).toBe(true);
    if (!mia.ok) return;
    const miaId = mia.rows[0].id as string;

    const leo = await attempt(db, { parent: ana.userId }, "insert into public.kids (name) values ($1) returning id", [
      "Leo",
    ]);
    expect(leo.ok).toBe(true);
    if (!leo.ok) return;
    const leoId = leo.rows[0].id as string;

    // An inactive chore for any kid.
    const inactive = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3) returning id",
      [ana.familyId, "Mop", 5],
    );
    expect(inactive.ok).toBe(true);
    if (!inactive.ok) return;
    const inactiveId = inactive.rows[0].id as string;
    const deactivate = await attempt(
      db,
      { parent: ana.userId },
      "update public.chores set active = false where id = $1",
      [inactiveId],
    );
    expect(deactivate.ok).toBe(true);

    // A chore assigned to Leo.
    const leoChore = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points, kid_id) values ($1, $2, $3, $4) returning id",
      [ana.familyId, "Walk the dog", 5, leoId],
    );
    expect(leoChore.ok).toBe(true);
    if (!leoChore.ok) return;
    const leoChoreId = leoChore.rows[0].id as string;

    // A pending completion of "Dishes" by Mia.
    const dishes = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3) returning id",
      [ana.familyId, "Dishes", 5],
    );
    expect(dishes.ok).toBe(true);
    if (!dishes.ok) return;
    const dishesId = dishes.rows[0].id as string;

    const pending = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3)",
      [ana.familyId, dishesId, miaId],
    );
    expect(pending.ok).toBe(true);
    if (!pending.ok) return;

    // The service role inserts an inactive chore, Leo's chore by Mia, and a second "Dishes" by Mia.
    const inactiveIns = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3)",
      [ana.familyId, inactiveId, miaId],
    );
    expect(inactiveIns.ok).toBe(false);
    if (!inactiveIns.ok) {
      expect(inactiveIns.code).toBe("P0001");
      expect(inactiveIns.message).toContain("chore is not active");
    }

    const wrongKid = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3)",
      [ana.familyId, leoChoreId, miaId],
    );
    expect(wrongKid.ok).toBe(false);
    if (!wrongKid.ok) {
      expect(wrongKid.code).toBe("P0001");
      expect(wrongKid.message).toContain("chore is for another kid");
    }

    const duplicate = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3)",
      [ana.familyId, dishesId, miaId],
    );
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.code).toBe("23505");

    // Ana herself cannot insert a completion.
    const anaIns = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3)",
      [ana.familyId, dishesId, miaId],
    );
    expect(anaIns.ok).toBe(false);
    if (!anaIns.ok) expect(anaIns.code).toBe("42501");
  });

  it("a parent approves and cannot change the decision", async () => {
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

    const cat = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3) returning id",
      [ana.familyId, "Feed the cat", 10],
    );
    expect(cat.ok).toBe(true);
    if (!cat.ok) return;
    const catId = cat.rows[0].id as string;

    const first = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3) returning id",
      [ana.familyId, dishesId, miaId],
    );
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const firstId = first.rows[0].id as string;

    const second = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3) returning id",
      [ana.familyId, catId, miaId],
    );
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    const secondId = second.rows[0].id as string;

    // Ana approves the first completion.
    const approve = await attempt(
      db,
      { parent: ana.userId },
      "update public.completions set status = 'approved' where id = $1 returning status, decided_at",
      [firstId],
    );
    expect(approve.ok).toBe(true);
    if (!approve.ok) return;
    expect(approve.rows[0].status).toBe("approved");
    expect(approve.rows[0].decided_at).not.toBeNull();

    // Then she tries to change the decision again.
    const reject = await attempt(
      db,
      { parent: ana.userId },
      "update public.completions set status = 'rejected' where id = $1",
      [firstId],
    );
    expect(reject.ok).toBe(false);
    if (!reject.ok) {
      expect(reject.code).toBe("P0001");
      expect(reject.message).toContain("completion already decided");
    }

    // Separately, she tries to change the points on another pending completion.
    const changePoints = await attempt(
      db,
      { parent: ana.userId },
      "update public.completions set points = $1 where id = $2",
      [20, secondId],
    );
    expect(changePoints.ok).toBe(false);
    if (!changePoints.ok) {
      expect(changePoints.code).toBe("P0001");
      expect(changePoints.message).toContain("only the status can change");
    }
  });

  it("other families cannot see or decide", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");
    const ben = await createUser(db, "Ben");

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

    const completion = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3) returning id",
      [ana.familyId, dishesId, miaId],
    );
    expect(completion.ok).toBe(true);
    if (!completion.ok) return;
    const completionId = completion.rows[0].id as string;

    // Ben sees none and his approval affects 0 rows.
    const benSelect = await attempt(db, { parent: ben.userId }, "select id from public.completions");
    expect(benSelect.ok && benSelect.rows).toEqual([]);

    const benApprove = await attempt(
      db,
      { parent: ben.userId },
      "update public.completions set status = 'approved' where id = $1",
      [completionId],
    );
    expect(benApprove.ok).toBe(true);
    if (benApprove.ok) expect(benApprove.affected).toBe(0);

    // An anonymous caller sees none.
    const anonSelect = await attempt(db, "anon", "select id from public.completions");
    expect(anonSelect.ok && anonSelect.rows).toEqual([]);

    // The completion is still pending for Ana.
    const still = await attempt(
      db,
      { parent: ana.userId },
      "select status from public.completions where id = $1",
      [completionId],
    );
    expect(still.ok && still.rows).toEqual([{ status: "pending" }]);
  });
});
