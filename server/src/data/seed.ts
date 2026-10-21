import type { Db } from 'mongodb';
import { lessons } from './lessons.js';
import { collections } from '../models/collections.js';
import { ensureIndexes } from '../config/database.js';
export async function seedDatabase(db: Db) {
  await ensureIndexes(db);
  await collections(db).lessons.bulkWrite(
    lessons.map((value) => ({
      updateOne: { filter: { _id: value._id }, update: { $setOnInsert: value }, upsert: true },
    })),
  );
}
