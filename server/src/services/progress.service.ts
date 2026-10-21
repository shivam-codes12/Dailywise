import type { Db } from 'mongodb';
import type { Progress } from '../../../shared/types.js';
import { collections } from '../models/collections.js';
import { streaks } from './calendar.service.js';
export async function getProgress(db: Db, guestId: string, date: string): Promise<Progress> {
  const rows = await collections(db)
    .completions.find({ guestId, date: { $lte: date } })
    .sort({ date: -1 })
    .toArray();
  const completedDates = rows.map((row) => row.date);
  const { currentStreak, longestStreak } = streaks(completedDates, date);
  const badgeData = [
    {
      id: 'first',
      title: 'First little win',
      description: 'Complete your first daily lesson.',
      target: 1,
      current: Math.min(rows.length, 1),
    },
    {
      id: 'three',
      title: 'Finding your rhythm',
      description: 'Learn three days in a row.',
      target: 3,
      current: Math.min(longestStreak, 3),
    },
    {
      id: 'seven',
      title: 'A wiser week',
      description: 'Learn seven days in a row.',
      target: 7,
      current: Math.min(longestStreak, 7),
    },
  ];
  return {
    totalPoints: rows.reduce((sum, row) => sum + row.points, 0),
    currentStreak,
    longestStreak,
    completedDays: rows.length,
    completedDates,
    badges: badgeData.map((badge) => ({ ...badge, earned: badge.current >= badge.target })),
    history: rows.map((row) => ({
      id: row._id,
      date: row.date,
      title: row.title,
      points: row.points,
      score: row.score,
      total: row.total,
    })),
  };
}
