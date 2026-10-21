import { MongoClient, type Db } from 'mongodb';
import { collections } from '../models/collections.js';
export async function ensureIndexes(db: Db) {
  const c = collections(db);
  await Promise.all([
    c.guests.createIndex({ sessionTokenHash: 1 }, { unique: true }),
    c.guests.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    c.lessons.createIndex({ rotationIndex: 1 }, { unique: true }),
    c.completions.createIndex({ guestId: 1, date: 1 }, { unique: true }),
  ]);
}
let connection: Promise<Db> | undefined;
export function getDatabase(): Promise<Db> {
  if (!connection) {
    connection = (async () => {
      if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.');
      const client = new MongoClient(process.env.MONGODB_URI, {
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 8000,
      });
      try {
        await client.connect();
        const db = client.db(process.env.MONGODB_DB || 'dailywise');
        await ensureIndexes(db);
        return db;
      } catch (error) {
        await client.close();
        throw error;
      }
    })().catch((error) => {
      connection = undefined;
      throw error;
    });
  }
  return connection;
}
