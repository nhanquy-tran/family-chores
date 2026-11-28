export function formatCents(cents: number): string {
  if (!Number.isInteger(cents) || cents < 0) {
    throw new RangeError("cents must be a whole number of at least 0");
  }

  const units = Math.floor(cents / 100);
  const remainder = cents % 100;
  const padded = remainder < 10 ? `0${remainder}` : `${remainder}`;
  return `${units}.${padded}`;
}

export function weeklySummary(input: {
  weekStart: string;
  kids: { name: string; chores: number; points: number; cents: number }[];
}): string {
  const lines: string[] = [`Week of ${input.weekStart}`];

  const sorted = [...input.kids].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    return a.name.localeCompare(b.name);
  });

  for (const kid of sorted) {
    if (kid.chores === 0) {
      lines.push(`${kid.name}: no chores this week`);
      continue;
    }

    const choreWord = kid.chores === 1 ? "chore" : "chores";
    const pointWord = kid.points === 1 ? "point" : "points";
    lines.push(
      `${kid.name}: ${kid.chores} ${choreWord}, ${kid.points} ${pointWord}, ${formatCents(kid.cents)}`,
    );
  }

  const totalCents = input.kids.reduce((sum, kid) => sum + kid.cents, 0);
  lines.push(`Total: ${formatCents(totalCents)}`);

  return lines.join("\n");
}

export function starOfTheWeek(
  kids: { name: string; points: number }[],
): string | null {
  const candidates = kids.filter((kid) => kid.points > 0);
  if (candidates.length === 0) return null;

  const winner = [...candidates].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    return a.name.localeCompare(b.name);
  })[0];

  return winner.name;
}
