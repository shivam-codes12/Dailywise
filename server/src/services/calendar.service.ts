export const TIMEZONE = 'Asia/Kolkata';
export function productDate(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}
export function dayNumber(date: string): number {
  return Date.parse(`${date}T00:00:00Z`) / 86400000;
}
export function addDays(date: string, amount: number): string {
  return new Date((dayNumber(date) + amount) * 86400000).toISOString().slice(0, 10);
}
export function resetAt(date: string): string {
  return new Date(`${addDays(date, 1)}T00:00:00+05:30`).toISOString();
}
export function lessonIndex(date: string, count: number): number {
  const offset = dayNumber(date) - dayNumber('2026-10-19');
  return ((offset % count) + count) % count;
}
export function streaks(dates: string[], today: string) {
  const unique = [...new Set(dates)].filter((date) => date <= today).sort();
  let longestStreak = 0,
    run = 0;
  unique.forEach((date, i) => {
    run = i > 0 && dayNumber(date) - dayNumber(unique[i - 1]) === 1 ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
  });
  const datesSet = new Set(unique);
  let cursor = datesSet.has(today) ? today : addDays(today, -1);
  let currentStreak = 0;
  while (datesSet.has(cursor)) {
    currentStreak++;
    cursor = addDays(cursor, -1);
  }
  return { currentStreak, longestStreak };
}
