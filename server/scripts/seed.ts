import '../src/config/env.js';
import { MongoClient } from 'mongodb';
import { seedDatabase } from '../src/data/seed.js';
if (!process.env.MONGODB_URI)
  throw new Error(
    'Set MONGODB_URI in server/.env to seed an external database. Local development seeds automatically.',
  );
const client = new MongoClient(process.env.MONGODB_URI);
try {
  await client.connect();
  await seedDatabase(client.db(process.env.MONGODB_DB || 'dailywise'));
  console.log('Fourteen lessons and required indexes are ready. Existing progress was preserved.');
} finally {
  await client.close();
}
