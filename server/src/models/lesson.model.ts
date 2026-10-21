import type { Lesson } from '../../../shared/types.js';

export interface StoredLesson extends Lesson {
  _id: string;
  rotationIndex: number;
  solutions: Record<string, { choiceId: string; explanation: string }>;
}
