import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, CheckCircle2, Flame, Lightbulb, Star } from 'lucide-react';
import type { Completion, Progress } from '../../../shared/types';
import type { DailyData } from '../context/DailyContext';
import { Eyebrow } from '../components/ui';

export function ResultPage({ data }: { data: DailyData }) {
  const location = useLocation();
  const state = location.state as { completion?: Completion; progress?: Progress } | null;
  const completion = state?.completion || data.today.completion;
  const progress = state?.progress || data.progress;
  if (!completion) return <Navigate to="/" replace />;
  return (
    <div className="page-enter mx-auto max-w-[820px]">
      <section className="relative overflow-hidden rounded-[24px] border border-[#dce3cd] bg-[#edf1e1] px-6 py-9 text-center sm:px-10 sm:py-11">
        <span className="relative mx-auto mb-5 grid h-[76px] w-[76px] place-items-center rounded-full border-[6px] border-white/60 bg-[#d4e1bd] text-forest">
          <Check size={34} strokeWidth={1.6} />
          <Star className="absolute -right-3 -top-2 text-gold" size={22} fill="#e6c47c" />
        </span>
        <Eyebrow>TODAY, YOU SHOWED UP FOR YOURSELF</Eyebrow>
        <h1 className="mt-3 font-display text-[40px] tracking-[-1px] sm:text-[48px]">
          A little wiser. <span className="italic text-forest">A little win.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#607053]">
          You finished “{completion.title}”. Every small lesson is a step forward.
        </p>
        <div className="mx-auto mt-7 flex max-w-[400px] justify-center divide-x divide-[#cdd7bd]">
          <div className="flex-1 px-3">
            <span className="flex items-center justify-center gap-1.5 font-display text-3xl">
              <Star size={19} className="text-[#9a782c]" />+{completion.points}
            </span>
            <p className="mt-1 text-[10px] text-muted">points confirmed</p>
          </div>
          <div className="flex-1 px-3">
            <span className="font-display text-3xl">
              {completion.score}
              <span className="text-xl text-[#5a694d]">/{completion.total}</span>
            </span>
            <p className="mt-1 text-[10px] text-muted">questions correct</p>
          </div>
          <div className="flex-1 px-3">
            <span className="flex items-center justify-center gap-1.5 font-display text-3xl">
              <Flame size={20} className="text-orange" />
              {progress.currentStreak}
            </span>
            <p className="mt-1 text-[10px] text-muted">day streak</p>
          </div>
        </div>
        <div className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-white/65 px-3 py-2 text-[10px] text-forest">
          <CheckCircle2 size={13} />
          Saved safely. You can come back to this result.
        </div>
      </section>
      <div className="mb-4 mt-9 flex items-center gap-2">
        <BookOpen size={18} className="text-forest" />
        <h2 className="font-display text-2xl">Take a little knowledge with you</h2>
      </div>
      <p className="mb-5 text-xs text-muted">
        {completion.score === completion.total
          ? 'Nicely done. Here’s why your answers work.'
          : 'A wrong answer is a chance to learn. Let’s look at each one.'}
      </p>
      <div className="space-y-4">
        {completion.reviews.map((review, index) => (
          <section key={review.questionId} className="panel p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${review.correct ? 'bg-sage text-forest' : 'bg-[#faf0dc] text-[#a08043]'}`}
              >
                {review.correct ? <Check size={16} /> : <Lightbulb size={15} />}
              </span>
              <div className="flex-1">
                <p className="eyebrow">
                  QUESTION {index + 1} · {review.correct ? 'GOT IT' : 'SOMETHING TO LEARN'}
                </p>
                <h3 className="mb-3 mt-2 text-sm font-semibold leading-relaxed">{review.prompt}</h3>
                {!review.correct && (
                  <p className="mb-1 text-xs text-muted">You chose: {review.selectedAnswer}</p>
                )}
                <p className="text-sm font-semibold text-forest">{review.correctAnswer}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{review.explanation}</p>
              </div>
            </div>
          </section>
        ))}
      </div>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-sm text-xs leading-relaxed text-muted">
          That’s your little win for today.
          <br />
          Your next lesson arrives at midnight IST.
        </p>
        <Link to="/progress" className="btn-primary">
          See my progress <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
