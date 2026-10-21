import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { MongoClient, type Db } from 'mongodb';
import request from 'supertest';
import { randomUUID } from 'node:crypto';
import { createApp } from '../src/app';
import { collections } from '../src/models/collections';
import { seedDatabase } from '../src/data/seed';
import { lessons } from '../src/data/lessons';
import { lessonIndex, productDate } from '../src/services/calendar.service';
import type { Submission } from '../../shared/types';

let mongo: MongoMemoryServer, client: MongoClient, db: Db;
let time: Date;
let app: ReturnType<typeof createApp>;
let cookie: string;
function body(correct = true): Submission {
  const date = productDate(time),
    lesson = lessons[lessonIndex(date, lessons.length)];
  return {
    challengeDate: date,
    answers: lesson.questions.map((q) => ({
      questionId: q.id,
      choiceId: correct
        ? lesson.solutions[q.id].choiceId
        : q.choices.find((c) => c.id !== lesson.solutions[q.id].choiceId)!.id,
    })),
  };
}
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  client = await new MongoClient(mongo.getUri()).connect();
});
beforeEach(async () => {
  db = client.db(`dailywise_test_${randomUUID().replaceAll('-', '')}`);
  await seedDatabase(db);
  time = new Date('2026-10-21T08:00:00Z');
  app = createApp({
    database: async () => db,
    now: () => time,
    origin: 'http://localhost:5173',
    production: false,
  });
  const session = await request(app).post('/api/session').send({}).expect(201);
  cookie = session.headers['set-cookie'][0].split(';')[0];
});
afterEach(async () => {
  if (!db.databaseName.startsWith('dailywise_test_'))
    throw new Error('Refusing to drop a non-test database.');
  await db.dropDatabase();
});
afterAll(async () => {
  await client?.close();
  await mongo?.stop();
});

describe('guest identity and API boundaries', () => {
  it('keeps health available without a database', async () => {
    await request(
      createApp({
        database: async () => {
          throw new Error('offline');
        },
      }),
    )
      .get('/api/health')
      .expect(200, { status: 'ok', app: 'DailyWise' });
  });
  it('uses an HttpOnly cookie and stores a hash rather than the token', async () => {
    const session = await request(app)
      .post('/api/session')
      .set('Cookie', cookie)
      .send({})
      .expect(200);
    const row = await collections(db).guests.findOne({ _id: session.body.guestId });
    expect(row!.sessionTokenHash).not.toBe(cookie.split('=')[1]);
    const fresh = await request(app).post('/api/session').send({}).expect(201);
    expect(fresh.headers['set-cookie'][0]).toContain('HttpOnly');
    expect(fresh.headers['set-cookie'][0]).toContain('SameSite=Lax');
  });
  it('requires a valid session for lessons, progress, and submission', async () => {
    await request(app).get('/api/today').expect(401);
    await request(app).get('/api/progress').expect(401);
    await request(app).post('/api/completions').send(body()).expect(401);
    await request(app).get('/api/today').set('Cookie', 'dailywise_session=invented').expect(401);
  });
  it('rejects cross-origin mutations before creating a guest or reward', async () => {
    await request(app)
      .post('/api/session')
      .set('Origin', 'https://untrusted.example')
      .send({})
      .expect(403);
    await request(app)
      .post('/api/completions')
      .set('Cookie', cookie)
      .set('Sec-Fetch-Site', 'cross-site')
      .send(body())
      .expect(403);
    expect(await collections(db).completions.countDocuments()).toBe(0);
  });
  it('expires the guest session after 30 days', async () => {
    time = new Date('2026-11-21T08:00:00Z');
    await request(app).get('/api/progress').set('Cookie', cookie).expect(401);
    await request(app).post('/api/session').set('Cookie', cookie).send({}).expect(201);
  });
  it('does not expose the answer key in the daily lesson', async () => {
    const response = await request(app).get('/api/today').set('Cookie', cookie).expect(200);
    expect(response.body.lesson).not.toHaveProperty('solutions');
    expect(response.body.lesson).not.toHaveProperty('_id');
    expect(response.body.lesson.questions[0]).not.toHaveProperty('explanation');
    expect(response.body.timezone).toBe('Asia/Kolkata');
    expect(response.headers['cache-control']).toBe('no-store');
  });
});
describe('durable daily reward', () => {
  it('scores on the server, records the reward, and returns confirmed progress', async () => {
    const response = await request(app)
      .post('/api/completions')
      .set('Cookie', cookie)
      .send(body())
      .expect(201);
    expect(response.body.completion).toMatchObject({ score: 3, total: 3, points: 10 });
    expect(response.body.progress).toMatchObject({
      totalPoints: 10,
      completedDays: 1,
      currentStreak: 1,
    });
    expect(response.body.progress.badges[0].earned).toBe(true);
    expect(await collections(db).completions.countDocuments()).toBe(1);
    const today = await request(app).get('/api/today').set('Cookie', cookie).expect(200);
    expect(today.body.completion.id).toBe(response.body.completion.id);
  });
  it('rewards completion when answers are wrong and gives explanations', async () => {
    const response = await request(app)
      .post('/api/completions')
      .set('Cookie', cookie)
      .send(body(false))
      .expect(201);
    expect(response.body.completion).toMatchObject({ score: 0, total: 3, points: 10 });
    expect(
      response.body.completion.reviews.every(
        (r: { correct: boolean; explanation: string }) => !r.correct && r.explanation.length > 10,
      ),
    ).toBe(true);
  });
  it('returns the same saved result when a response is lost and retried', async () => {
    const first = await request(app)
      .post('/api/completions')
      .set('Cookie', cookie)
      .send(body())
      .expect(201);
    const retried = await request(app)
      .post('/api/completions')
      .set('Cookie', cookie)
      .send(body(false))
      .expect(200);
    expect(retried.body.completion).toEqual(first.body.completion);
    expect(retried.body.alreadyCompleted).toBe(true);
    expect(retried.body.progress.totalPoints).toBe(10);
  });
  it('grants exactly one credit under concurrent submissions', async () => {
    const responses = await Promise.all(
      Array.from({ length: 12 }, () =>
        request(app).post('/api/completions').set('Cookie', cookie).send(body()),
      ),
    );
    expect(responses.every((response) => [200, 201].includes(response.status))).toBe(true);
    expect(responses.filter((response) => response.status === 201)).toHaveLength(1);
    expect(new Set(responses.map((response) => response.body.completion.id)).size).toBe(1);
    expect(await collections(db).completions.countDocuments()).toBe(1);
    const progress = await request(app).get('/api/progress').set('Cookie', cookie).expect(200);
    expect(progress.body.totalPoints).toBe(10);
  });
  it('rejects duplicate questions and unknown choices', async () => {
    const duplicate = body();
    duplicate.answers[1] = duplicate.answers[0];
    await request(app).post('/api/completions').set('Cookie', cookie).send(duplicate).expect(400);
    const unknown = body();
    unknown.answers[0].choiceId = 'made-up';
    await request(app).post('/api/completions').set('Cookie', cookie).send(unknown).expect(400);
    expect(await collections(db).completions.countDocuments()).toBe(0);
  });
  it('rejects missing answers and client-supplied scores, points, or guest IDs', async () => {
    const invalidBodies = [
      { ...body(), answers: body().answers.slice(0, 2) },
      { ...body(), points: 999 },
      { ...body(), score: 3 },
      { ...body(), guestId: 'another-guest' },
    ];
    for (const invalid of invalidBodies)
      await request(app).post('/api/completions').set('Cookie', cookie).send(invalid).expect(400);
    expect(await collections(db).completions.countDocuments()).toBe(0);
  });
  it('isolates one guest’s progress from another guest', async () => {
    await request(app).post('/api/completions').set('Cookie', cookie).send(body()).expect(201);
    const other = await request(app).post('/api/session').send({}).expect(201);
    const otherCookie = other.headers['set-cookie'][0].split(';')[0];
    const response = await request(app).get('/api/progress').set('Cookie', otherCookie).expect(200);
    expect(response.body.totalPoints).toBe(0);
    expect(response.body.history).toEqual([]);
  });
  it('rejects a first submission for an expired daily challenge', async () => {
    const originalBody = body();
    time = new Date('2026-10-21T18:30:00Z');
    const response = await request(app)
      .post('/api/completions')
      .set('Cookie', cookie)
      .send(originalBody)
      .expect(409);
    expect(response.body.code).toBe('CHALLENGE_EXPIRED');
    expect(await collections(db).completions.countDocuments()).toBe(0);
  });
  it('can recover yesterday’s successful submission after midnight', async () => {
    const originalBody = body();
    const first = await request(app)
      .post('/api/completions')
      .set('Cookie', cookie)
      .send(originalBody)
      .expect(201);
    time = new Date('2026-10-21T18:30:00Z');
    const retried = await request(app)
      .post('/api/completions')
      .set('Cookie', cookie)
      .send(originalBody)
      .expect(200);
    expect(retried.body.completion.id).toBe(first.body.completion.id);
    expect(retried.body.progress.currentStreak).toBe(1);
  });
  it('permits a new reward the next day and advances the streak', async () => {
    await request(app).post('/api/completions').set('Cookie', cookie).send(body()).expect(201);
    time = new Date('2026-10-22T08:00:00Z');
    const response = await request(app)
      .post('/api/completions')
      .set('Cookie', cookie)
      .send(body())
      .expect(201);
    expect(response.body.progress).toMatchObject({
      totalPoints: 20,
      currentStreak: 2,
      longestStreak: 2,
      completedDays: 2,
    });
  });
  it('can seed repeatedly without deleting progress', async () => {
    await request(app).post('/api/completions').set('Cookie', cookie).send(body()).expect(201);
    await seedDatabase(db);
    await seedDatabase(db);
    expect(await collections(db).lessons.countDocuments()).toBe(14);
    expect(await collections(db).completions.countDocuments()).toBe(1);
  });
  it('returns an honest service error when the database is unavailable', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const unavailable = createApp({
        database: async () => {
          throw new Error('offline');
        },
      });
      const response = await request(unavailable)
        .post('/api/completions')
        .set('Cookie', cookie)
        .send(body())
        .expect(503);
      expect(response.body).not.toHaveProperty('completion');
      expect(response.body.message).toContain('not been confirmed');
    } finally {
      log.mockRestore();
    }
  });
});
