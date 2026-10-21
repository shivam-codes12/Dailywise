import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import { randomUUID } from 'node:crypto';
import { chromium } from '@playwright/test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { MongoClient } from 'mongodb';
import { seedDatabase } from '../server/src/data/seed.js';

// Own isolated database: never reads or modifies the configured Atlas database.
const mongo = await MongoMemoryServer.create();
const client = await new MongoClient(mongo.getUri()).connect();
const databaseName = `dailywise_smoke_${randomUUID().replaceAll('-', '')}`;
const baseURL = 'http://localhost:3002';
await seedDatabase(client.db(databaseName));
const server = spawn(process.execPath, ['--import', 'tsx', 'server/src/server.ts'], {
  env: {
    ...process.env,
    MONGODB_URI: mongo.getUri(),
    MONGODB_DB: databaseName,
    PORT: '3002',
    APP_ORIGIN: baseURL,
    NODE_ENV: 'production',
  },
  stdio: 'pipe',
  windowsHide: true,
});
let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
try {
  let ready = false;
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      ready = (await fetch(`${baseURL}/api/health`)).ok;
    } catch {
      /* Startup is still in progress. */
    }
    if (ready) break;
    await wait(150);
  }
  if (!ready) throw new Error('Production server did not start. Ensure port 3002 is available.');
  browser = await chromium.launch();
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 360, height: 800 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: 200 * 1024,
    uploadThroughput: 80 * 1024,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const started = Date.now();
  await page.goto('/');
  await page.getByRole('link', { name: 'Start today’s lesson' }).waitFor();
  const readyMs = Date.now() - started;
  const resources = await page.evaluate(() =>
    performance.getEntriesByType('resource').map((value) => ({
      name: value.name,
      bytes: (value as PerformanceResourceTiming).transferSize,
    })),
  );
  await mkdir('artifacts', { recursive: true });
  await page.screenshot({
    path: 'artifacts/production-mobile.png',
    fullPage: true,
    animations: 'disabled',
  });
  await page.getByRole('link', { name: 'Start today’s lesson' }).click();
  await page.getByRole('button', { name: 'Let’s try it' }).click();
  for (let index = 0; index < 3; index++) {
    await page.getByRole('radio').first().check();
    await page
      .getByRole('button', { name: index < 2 ? 'Next question' : 'Finish & earn 10 points' })
      .click();
  }
  await page.getByRole('heading', { name: 'A little wiser. A little win.' }).waitFor();
  await page.goto('/progress');
  await page.getByRole('heading', { name: 'Your little win history' }).waitFor();
  const progress = await (await page.request.get('/api/progress')).json();
  if (progress.totalPoints !== 10 || progress.completedDays !== 1 || errors.length)
    throw new Error(
      `Production flow failed: ${JSON.stringify({ points: progress.totalPoints, errors })}`,
    );
  const cookies = await context.cookies();
  const cookie = cookies.find((value) => value.name === 'dailywise_session');
  if (!cookie?.secure || !cookie.httpOnly || cookie.sameSite !== 'Lax')
    throw new Error('Production cookie flags were not applied.');
  console.log(
    JSON.stringify({
      status: 'passed',
      readyMs,
      network: '200 KiB/s down, 80 KiB/s up, 150ms latency',
      cpuSlowdown: '4x',
      resourceBytes: resources.reduce((sum, value) => sum + value.bytes, 0),
      externalResources: resources.filter((value) => !value.name.startsWith(baseURL)).length,
      confirmedPoints: progress.totalPoints,
      productionCookie: {
        secure: cookie.secure,
        httpOnly: cookie.httpOnly,
        sameSite: cookie.sameSite,
      },
      consoleErrors: errors,
    }),
  );
} finally {
  await browser?.close();
  server.kill();
  await client.close();
  await mongo.stop();
}
