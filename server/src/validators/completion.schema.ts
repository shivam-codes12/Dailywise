import { z } from 'zod';

export const submissionSchema = z
  .object({
    challengeDate: z.iso.date(),
    answers: z
      .array(
        z
          .object({
            questionId: z.string().max(20),
            choiceId: z.string().max(10),
          })
          .strict(),
      )
      .length(3),
  })
  .strict();
