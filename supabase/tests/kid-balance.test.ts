import { describe, expect, it } from "vitest";
import { attempt, createDb, createUser } from "./harness";

describe("kid balances", () => {
  it("balances count only approved completions", async () => {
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

    // Chores worth 5 and 3 points.
    const five = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3) returning id",
      [ana.familyId, "Dishes", 5],
    );
    expect(five.ok).toBe(true);
    if (!five.ok) return;
    const fiveId = five.rows[0].id as string;

    const three = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3) returning id",
      [ana.familyId, "Laundry", 3],
    );
    expect(three.ok).toBe(true);
    if (!three.ok) return;
    const threeId = three.rows[0].id as string;

    // Mia's completions: 5 approved, 3 approved, 5 pending, 3 rejected.
    const first = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3) returning id",
      [ana.familyId, fiveId, miaId],
    );
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const firstId = first.rows[0].id as string;

    const approveFirst = await attempt(
      db,
      { parent: ana.userId },
      "update public.completions set status = 'approved' where id = $1",
      [firstId],
    );
    expect(approveFirst.ok).toBe(true);

    const second = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3) returning id",
      [ana.familyId, threeId, miaId],
    );
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    const secondId = second.rows[0].id as string;

    const approveSecond = await attempt(
      db,
      { parent: ana.userId },
      "update public.completions set status = 'approved' where id = $1",
      [secondId],
    );
    expect(approveSecond.ok).toBe(true);

    // A pending completion of the 5-point chore (allowed once the first is decided).
    const pending = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3)",
      [ana.familyId, fiveId, miaId],
    );
    expect(pending.ok).toBe(true);

    // A rejected completion of the 3-point chore.
    const rejected = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3) returning id",
      [ana.familyId, threeId, miaId],
    );
    expect(rejected.ok).toBe(true);
    if (!rejected.ok) return;
    const rejectedId = rejected.rows[0].id as string;

    const reject = await attempt(
      db,
      { parent: ana.userId },
      "update public.completions set status = 'rejected' where id = $1",
      [rejectedId],
    );
    expect(reject.ok).toBe(true);

    // Approved points sum to 5 + 3 = 8; pending (5) and rejected (3) do not count; Leo has none -> 0.
    const balances = await attempt(db, { parent: ana.userId }, "select * from public.kid_balances()");
    expect(balances.ok).toBe(true);
    if (!balances.ok) return;
    expect(balances.rows).toEqual([
      { kid_id: leoId, name: "Leo", points: 0 },
      { kid_id: miaId, name: "Mia", points: 8 },
    ]);
  });

  it("another family and an anonymous caller", async () => {
    const db = await createDb();
    const ana = await createUser(db, "Ana");
    const ben = await createUser(db, "Ben");

    const mia = await attempt(db, { parent: ana.userId }, "insert into public.kids (name) values ($1) returning id", [
      "Mia",
    ]);
    expect(mia.ok).toBe(true);
    if (!mia.ok) return;
    const miaId = mia.rows[0].id as string;

    const chore = await attempt(
      db,
      { parent: ana.userId },
      "insert into public.chores (family_id, title, points) values ($1, $2, $3) returning id",
      [ana.familyId, "Dishes", 5],
    );
    expect(chore.ok).toBe(true);
    if (!chore.ok) return;
    const choreId = chore.rows[0].id as string;

    const completion = await attempt(
      db,
      "service",
      "insert into public.completions (family_id, chore_id, kid_id) values ($1, $2, $3) returning id",
      [ana.familyId, choreId, miaId],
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

    const zoe = await attempt(db, { parent: ben.userId }, "insert into public.kids (name) values ($1) returning id", [
      "Zoe",
    ]);
    expect(zoe.ok).toBe(true);
    if (!zoe.ok) return;
    const zoeId = zoe.rows[0].id as string;

    // Ben sees only his own kid, whose balance is 0 (no approved completions).
    const benBalances = await attempt(db, { parent: ben.userId }, "select * from public.kid_balances()");
    expect(benBalances.ok).toBe(true);
    if (!benBalances.ok) return;
    expect(benBalances.rows).toEqual([{ kid_id: zoeId, name: "Zoe", points: 0 }]);

    // An anonymous caller cannot execute the function at all.
    const anonBalances = await attempt(db, "anon", "select * from public.kid_balances()");
    expect(anonBalances.ok).toBe(false);
    if (!anonBalances.ok) expect(anonBalances.code).toBe("42501");
  });
});
