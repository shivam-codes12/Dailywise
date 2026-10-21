import type { Db } from 'mongodb';
import type { Today } from '../../../shared/types.js';
import { collections } from '../models/collections.js';
import { toCompletion } from '../models/completion.model.js';
import { publicLesson } from '../data/lessons.js';
import { ApiError } from '../utils/ApiError.js';
import { lessonIndex, productDate, resetAt, TIMEZONE } from './calendar.service.js';

export async function getDailyLesson(db: Db, date: string) {
  const lessons = await collections(db).lessons.find().sort({ rotationIndex: 1 }).toArray();
  if (!lessons.length) {
    throw new ApiError(503, 'Lessons are being prepared. Please try again shortly.', 'NOT_SEEDED');
  }
  const index = lessonIndex(date, lessons.length);
  return { lesson: lessons[index], index, lessons };
}

export async function getToday(db: Db, guestId: string, time: Date): Promise<Today> {
  const date = productDate(time);
  const { lesson, index, lessons } = await getDailyLesson(db, date);
  const completion = await collections(db).completions.findOne({ guestId, date });
  return {
    date,
    serverTime: time.toISOString(),
    resetAt: resetAt(date),
    timezone: TIMEZONE,
    lesson: publicLesson(lesson),
    completion: completion ? toCompletion(completion) : null,
    upcoming: [1, 2, 3].map((offset) => {
      const next = lessons[(index + offset) % lessons.length];
      return { topic: next.topic, title: next.title };
    }),
  };
}
