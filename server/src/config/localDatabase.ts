import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { SERVER_ROOT } from './paths.js';

export async function startLocalDatabase() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const dbPath = join(SERVER_ROOT, '.data/mongo');
  await mkdir(dbPath, { recursive: true });
  const mongo = await MongoMemoryServer.create({
    instance: { dbPath, storageEngine: 'wiredTiger' },
  });
  process.env.MONGODB_URI = mongo.getUri();
  console.log('Local MongoDB ready. Data is stored in server/.data/mongo.');
  return () => mongo.stop({ doCleanup: false });
}
