import type { Db } from 'mongodb';
import type { GuestDocument } from './guest.model.js';
import type { StoredLesson } from './lesson.model.js';
import type { CompletionDocument } from './completion.model.js';

export const collections = (db: Db) => ({
  guests: db.collection<GuestDocument>('guests'),
  lessons: db.collection<StoredLesson>('lessons'),
  completions: db.collection<CompletionDocument>('completions'),
});
