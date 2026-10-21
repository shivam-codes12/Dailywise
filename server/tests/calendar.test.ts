import { describe, expect, it } from 'vitest';
import {
  addDays,
  lessonIndex,
  productDate,
  resetAt,
  streaks,
} from '../src/services/calendar.service';

describe('daily calendar in India Standard Time', () => {
  it('changes days at midnight IST instead of UTC', () => {
    expect(productDate(new Date('2026-10-20T18:29:59Z'))).toBe('2026-10-20');
    expect(productDate(new Date('2026-10-20T18:30:00Z'))).toBe('2026-10-21');
    expect(resetAt('2026-10-20')).toBe('2026-10-20T18:30:00.000Z');
  });
  it('handles month, year, and leap-day boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });
  it('rotates lessons deterministically, including dates before the anchor', () => {
    expect(lessonIndex('2026-10-19', 14)).toBe(0);
    expect(lessonIndex('2026-11-02', 14)).toBe(0);
    expect(lessonIndex('2026-10-18', 14)).toBe(13);
  });
});
describe('streaks derived from confirmed completions', () => {
  it('starts at zero with no history', () =>
    expect(streaks([], '2026-10-21')).toEqual({ currentStreak: 0, longestStreak: 0 }));
  it('preserves yesterday’s streak until today ends', () =>
    expect(streaks(['2026-10-19', '2026-10-20'], '2026-10-21')).toEqual({
      currentStreak: 2,
      longestStreak: 2,
    }));
  it('extends once when today is completed', () =>
    expect(streaks(['2026-10-19', '2026-10-20', '2026-10-21', '2026-10-21'], '2026-10-21')).toEqual(
      { currentStreak: 3, longestStreak: 3 },
    ));
  it('resets after a missed full day while retaining the longest streak', () =>
    expect(streaks(['2026-10-18', '2026-10-19'], '2026-10-21')).toEqual({
      currentStreak: 0,
      longestStreak: 2,
    }));
  it('counts across year boundaries and handles unordered data', () =>
    expect(streaks(['2027-01-01', '2026-12-30', '2026-12-31'], '2027-01-01')).toEqual({
      currentStreak: 3,
      longestStreak: 3,
    }));
  it('ignores future dates and finds the longest previous run', () =>
    expect(
      streaks(['2026-10-15', '2026-10-16', '2026-10-17', '2026-10-21', '2026-10-22'], '2026-10-21'),
    ).toEqual({ currentStreak: 1, longestStreak: 3 }));
});
