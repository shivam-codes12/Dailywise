import { randomUUID } from 'node:crypto';
import { MongoServerError, type Db } from 'mongodb';
import type { Review, Submission } from '../../../shared/types.js';
import { collections } from '../models/collections.js';
import { toCompletion, type CompletionDocument } from '../models/completion.model.js';
import { ApiError } from '../utils/ApiError.js';
import { productDate } from './calendar.service.js';
import { getDailyLesson } from './lesson.service.js';
import { getProgress } from './progress.service.js';

export async function submitCompletion(
  db: Db,
  guestId: string,
  input: Submission,
  now: () => Date,
) {
  const { challengeDate, answers } = input;
  const c = collections(db);
  const saved = await c.completions.findOne({ guestId, date: challengeDate });
  if (saved) {
    return {
      completion: toCompletion(saved),
      alreadyCompleted: true,
      progress: await getProgress(db, guestId, productDate(now())),
    };
  }

  const time = now();
  const date = productDate(time);
  if (date !== challengeDate) {
    throw new ApiError(
      409,
      'A new daily lesson is ready. Head back to Today to start it.',
      'CHALLENGE_EXPIRED',
    );
  }
  const { lesson } = await getDailyLesson(db, date);
  const distinctQuestions = new Set(answers.map((answer) => answer.questionId));
  const hasUnknownAnswer = answers.some(
    (answer) =>
      !lesson.questions.some(
        (question) =>
          question.id === answer.questionId &&
          question.choices.some((choice) => choice.id === answer.choiceId),
      ),
  );
  if (distinctQuestions.size !== 3 || hasUnknownAnswer) {
    throw new ApiError(
      400,
      'Those answers do not match today’s questions. Please reload the lesson.',
      'INVALID_ANSWERS',
    );
  }

  const reviews: Review[] = lesson.questions.map((question) => {
    const selected = answers.find((answer) => answer.questionId === question.id)!;
    const solution = lesson.solutions[question.id];
    return {
      questionId: question.id,
      prompt: question.prompt,
      selectedAnswer: question.choices.find((choice) => choice.id === selected.choiceId)!.label,
      correctAnswer: question.choices.find((choice) => choice.id === solution.choiceId)!.label,
      correct: selected.choiceId === solution.choiceId,
      explanation: solution.explanation,
    };
  });
  const completion: CompletionDocument = {
    _id: randomUUID(),
    guestId,
    date,
    lessonId: lesson.id,
    lessonVersion: lesson.version,
    title: lesson.title,
    score: reviews.filter((review) => review.correct).length,
    total: reviews.length,
    points: 10,
    completedAt: time.toISOString(),
    reviews,
  };

  // MongoDB's unique (guestId, date) index is the final guard against duplicate rewards.
  try {
    await c.completions.insertOne(completion);
  } catch (error) {
    if (!(error instanceof MongoServerError) || error.code !== 11000) throw error;
    const original = await c.completions.findOne({ guestId, date });
    if (!original) throw error;
    return {
      completion: toCompletion(original),
      alreadyCompleted: true,
      progress: await getProgress(db, guestId, productDate(now())),
    };
  }
  return {
    completion: toCompletion(completion),
    alreadyCompleted: false,
    progress: await getProgress(db, guestId, date),
  };
}
