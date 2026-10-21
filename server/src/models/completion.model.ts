import type { Completion } from '../../../shared/types.js';

export interface CompletionDocument extends Omit<Completion, 'id'> {
  _id: string;
  guestId: string;
  lessonId: string;
  lessonVersion: number;
}

export function toCompletion(row: CompletionDocument): Completion {
  return {
    id: row._id,
    date: row.date,
    title: row.title,
    score: row.score,
    total: row.total,
    points: row.points,
    completedAt: row.completedAt,
    reviews: row.reviews,
  };
}
