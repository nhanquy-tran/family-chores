const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86_400_000;

function toDayNumber(value: string): number {
  const match = DATE_RE.exec(value);
  if (!match) throw new RangeError(`invalid date: ${value}`);

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const time = Date.UTC(year, month - 1, day);
  const date = new Date(time);
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new RangeError(`invalid date: ${value}`);
  }

  return time / DAY_MS;
}

export function currentStreak(dates: string[], today: string): number {
  const todayDay = toDayNumber(today);

  const days = new Set<number>();
  for (const value of dates) {
    const day = toDayNumber(value);
    if (day <= todayDay) days.add(day);
  }

  let cursor = days.has(todayDay) ? todayDay : todayDay - 1;
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}
