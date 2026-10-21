export interface Choice {
  id: string;
  label: string;
}
export interface Question {
  id: string;
  prompt: string;
  choices: Choice[];
}
export interface Lesson {
  id: string;
  version: number;
  topic: string;
  title: string;
  description: string;
  introduction: string;
  example: { question: string; answer: string; explanation: string };
  questions: Question[];
}
export interface Answer {
  questionId: string;
  choiceId: string;
}
export interface Review {
  questionId: string;
  prompt: string;
  selectedAnswer: string;
  correctAnswer: string;
  correct: boolean;
  explanation: string;
}
export interface Completion {
  id: string;
  date: string;
  title: string;
  score: number;
  total: number;
  points: number;
  completedAt: string;
  reviews: Review[];
}
export interface Badge {
  id: string;
  title: string;
  description: string;
  earned: boolean;
  target: number;
  current: number;
}
export interface Progress {
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  completedDays: number;
  completedDates: string[];
  badges: Badge[];
  history: {
    id: string;
    date: string;
    title: string;
    points: number;
    score: number;
    total: number;
  }[];
}
export interface Today {
  date: string;
  serverTime: string;
  resetAt: string;
  timezone: string;
  lesson: Lesson;
  completion: Completion | null;
  upcoming: { topic: string; title: string }[];
}
export interface Session {
  guestId: string;
  expiresAt: string;
}
export interface Submission {
  challengeDate: string;
  answers: Answer[];
}
