import './config/env.js';
import express from 'express';
import { join } from 'node:path';
import { createApp } from './app.js';
import { getDatabase } from './config/database.js';
import { CLIENT_BUILD } from './config/paths.js';
import { seedDatabase } from './data/seed.js';

const production = process.env.NODE_ENV === 'production' || process.argv.includes('--production');
let stopMongo: (() => Promise<unknown>) | undefined;

if (!production) {
  process.env.APP_ORIGIN ||= 'http://localhost:5173';
  if (!process.env.MONGODB_URI) {
    const { startLocalDatabase } = await import('./config/localDatabase.js');
    stopMongo = await startLocalDatabase();
  }
  await seedDatabase(await getDatabase());
}

const app = createApp({ production });
if (production) {
  app.use(express.static(CLIENT_BUILD));
  app.get('/{*path}', (_req, res) => res.sendFile(join(CLIENT_BUILD, 'index.html')));
}

const port = Number(process.env.PORT || 3001);
const server = app.listen(port, production ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`DailyWise ${production ? 'app' : 'API'}: http://localhost:${port}`);
});

async function stop() {
  server.close();
  await stopMongo?.();
  process.exit(0);
}
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
