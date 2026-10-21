import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { Db } from 'mongodb';
import { collections } from '../models/collections.js';
import { SESSION_DURATION_MS } from '../config/session.js';

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

export async function findSessionGuest(db: Db, token: unknown, time: Date) {
  if (typeof token !== 'string') return null;
  return collections(db).guests.findOne({
    sessionTokenHash: hash(token),
    expiresAt: { $gt: time },
  });
}

export async function createOrResumeSession(db: Db, token: unknown, time: Date) {
  const existing = await findSessionGuest(db, token, time);
  if (existing) return { guest: existing, token: null };

  const newToken = randomBytes(32).toString('hex');
  const guest = {
    _id: randomUUID(),
    sessionTokenHash: hash(newToken),
    createdAt: time,
    expiresAt: new Date(time.getTime() + SESSION_DURATION_MS),
  };
  await collections(db).guests.insertOne(guest);
  return { guest, token: newToken };
}
