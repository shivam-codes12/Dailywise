import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  Lightbulb,
  LoaderCircle,
  LockKeyhole,
  Star,
} from 'lucide-react';
import type { Answer, Completion, Progress, Submission } from '../../../shared/types';
import { useDaily, type DailyData } from '../context/DailyContext';
import { api, RequestError } from '../services/api';
import { ErrorNotice, Eyebrow } from '../components/ui';

interface Draft {
  stage: number;
  choices: Record<string, string>;
}
function draftKey(data: DailyData) {
  return `dailywise:draft:${data.session.guestId}:${data.today.date}:${data.today.lesson.id}`;
}
function loadDraft(data: DailyData): Draft {
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey(data)) || 'null');
    if (
      draft &&
      Number.isInteger(draft.stage) &&
      draft.stage >= -1 &&
      draft.stage <= 2 &&
      typeof draft.choices === 'object' &&
      draft.choices !== null
    ) {
      const choices: Record<string, string> = {};
      for (const question of data.today.lesson.questions)
        if (question.choices.some((choice) => choice.id === draft.choices[question.id]))
          choices[question.id] = draft.choices[question.id];
      // An altered or incomplete stored draft cannot skip unanswered questions.
      const firstMissing = data.today.lesson.questions.findIndex(
        (question) => !choices[question.id],
      );
      return {
        stage: firstMissing === -1 ? draft.stage : Math.min(draft.stage, firstMissing),
        choices,
      };
    }
  } catch {
    /* A blocked or old local draft is safe to ignore. */
  }
  return { stage: -1, choices: {} };
}
export function LearnPage({ data }: { data: DailyData }) {
  const { today } = data;
  const { refresh } = useDaily();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Draft>(() => loadDraft(data));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [canSave, setCanSave] = useState(true);
  const key = draftKey(data);
  useEffect(() => {
    if (today.completion) return;
    try {
      localStorage.setItem(key, JSON.stringify(draft));
    } catch {
      setCanSave(false);
    }
  }, [draft, key, today.completion]);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [draft.stage]);
  if (today.completion) return <Navigate to="/result" replace />;
  const question = today.lesson.questions[draft.stage];
  const go = (stage: number) => {
    setError(null);
    setDraft((value) => ({ ...value, stage }));
  };
  async function submit() {
    if (submitting || today.lesson.questions.some((q) => !draft.choices[q.id])) return;
    setSubmitting(true);
    setError(null);
    const answers: Answer[] = today.lesson.questions.map((q) => ({
      questionId: q.id,
      choiceId: draft.choices[q.id],
    }));
    const body: Submission = { challengeDate: today.date, answers };
    try {
      const result = await api<{ completion: Completion; progress: Progress }>(
        '/completions',
        body,
      );
      try {
        localStorage.removeItem(key);
      } catch {
        /* Storage can be blocked. */
      }
      void refresh();
      navigate('/result', {
        replace: true,
        state: { completion: result.completion, progress: result.progress },
      });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Please try submitting again.');
      if (failure instanceof RequestError && failure.code === 'CHALLENGE_EXPIRED') setExpired(true);
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <div className="page-enter mx-auto max-w-[820px]">
      <Link
        to="/"
        className="mb-4 inline-flex min-h-10 items-center gap-2 text-xs font-medium text-muted hover:text-forest"
      >
        <ArrowLeft size={15} />
        Back to Today
      </Link>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Eyebrow>{today.lesson.topic}</Eyebrow>
        <div className="flex gap-4 text-[11px] text-muted">
          <span className="flex items-center gap-1.5">
            <Clock3 size={13} />
            At your pace
          </span>
          <span className="flex items-center gap-1.5">
            <Star size={13} className="text-gold" />
            10 demo points
          </span>
        </div>
      </div>
      <div
        className="mb-5 flex gap-2"
        aria-label={
          draft.stage === -1
            ? 'Read the lesson before three questions'
            : `Question ${draft.stage + 1} of 3`
        }
      >
        {['Learn', 'Question 1', 'Question 2', 'Question 3'].map((label, i) => (
          <div key={label} className="flex-1">
            <div
              className={`h-1 rounded-full ${i <= draft.stage + 1 ? 'bg-forest' : 'bg-[#e2e5d9]'}`}
            />
            <p
              className={`mt-2 text-[9px] sm:text-[10px] ${i === draft.stage + 1 ? 'font-semibold text-forest' : 'text-muted'}`}
            >
              {label}
            </p>
          </div>
        ))}
      </div>
      {error && <ErrorNotice message={error} />}
      {expired && (
        <button
          className="btn-primary mb-5"
          onClick={() => {
            void refresh();
            navigate('/');
          }}
        >
          Open today’s new lesson <ArrowRight size={16} />
        </button>
      )}
      {draft.stage === -1 ? (
        <section className="panel overflow-hidden">
          <div className="border-b border-[#dde3cf] bg-[#edf1e1] px-6 py-7 sm:px-9 sm:py-9">
            <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/70 text-forest">
              <BookOpen size={23} strokeWidth={1.5} />
            </span>
            <Eyebrow>ONE USEFUL LITTLE IDEA</Eyebrow>
            <h1 className="mt-3 font-display text-4xl leading-tight tracking-[-1px] sm:text-[42px]">
              {today.lesson.title}
              <span className="text-forest">.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-[1.9] text-[#5d6e56] sm:text-base">
              {today.lesson.introduction}
            </p>
          </div>
          <div className="p-6 sm:p-9">
            <div className="rounded-2xl border border-[#ede1cc] bg-[#fcf6e9] p-5 sm:p-6">
              <p className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#80602f]">
                <Lightbulb size={16} />
                Let’s see an example
              </p>
              <p className="text-sm leading-relaxed">{today.lesson.example.question}</p>
              <p className="mt-4 text-xl font-semibold text-forest">
                {today.lesson.example.answer}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {today.lesson.example.explanation}
              </p>
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-[250px] text-xs leading-relaxed text-muted">
                Ready to try? Three small questions.
                <br />
                Getting things wrong is how we learn.
              </p>
              <button onClick={() => go(0)} className="btn-primary w-full sm:w-auto">
                Let’s try it <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="panel p-5 sm:p-9" aria-busy={submitting}>
          <Eyebrow>QUESTION {draft.stage + 1} OF 3</Eyebrow>
          <h1 className="mb-6 mt-4 font-display text-[25px] leading-snug tracking-[-0.5px] sm:text-[34px]">
            {question.prompt}
          </h1>
          <fieldset disabled={submitting || expired} className="space-y-3">
            <legend className="sr-only">Choose one answer</legend>
            {question.choices.map((choice, index) => {
              const selected = draft.choices[question.id] === choice.id;
              return (
                <label
                  key={`${question.id}-${choice.id}`}
                  className={`answer relative cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-gold ${selected ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name={question.id}
                    value={choice.id}
                    checked={selected}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                    onChange={() => {
                      setError(null);
                      setDraft((value) => ({
                        ...value,
                        choices: { ...value.choices, [question.id]: choice.id },
                      }));
                    }}
                  />
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-xs font-semibold ${selected ? 'border-forest bg-forest text-white' : 'border-line bg-paper text-muted'}`}
                  >
                    {selected ? <Check size={16} /> : String.fromCharCode(65 + index)}
                  </span>
                  <span className="flex-1">{choice.label}</span>
                  <span
                    className={`h-4 w-4 shrink-0 rounded-full border ${selected ? 'border-[5px] border-forest bg-white' : 'border-[#cdd4c5]'}`}
                  />
                </label>
              );
            })}
          </fieldset>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <button
              className="btn-secondary"
              disabled={submitting}
              onClick={() => go(draft.stage - 1)}
            >
              <ArrowLeft size={16} />
              Back
            </button>
            {draft.stage < 2 ? (
              <button
                className="btn-primary gap-2 px-4"
                disabled={!draft.choices[question.id] || expired}
                onClick={() => go(draft.stage + 1)}
              >
                Next question <ArrowRight size={16} />
              </button>
            ) : (
              <button
                className="btn-primary"
                disabled={
                  submitting || expired || today.lesson.questions.some((q) => !draft.choices[q.id])
                }
                onClick={() => {
                  void submit();
                }}
              >
                {submitting ? (
                  <>
                    <LoaderCircle className="motion-safe:animate-spin" size={17} />
                    Confirming your win…
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={17} />
                    Finish & earn 10 points
                  </>
                )}
              </button>
            )}
          </div>
          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[10px] text-muted">
            <LockKeyhole size={11} />
            {canSave
              ? 'Your answers are saved on this device as you go.'
              : 'Keep this page open. Your browser is blocking draft storage.'}
          </p>
        </section>
      )}
      <p className="mt-5 text-center text-[11px] leading-relaxed text-muted">
        A reward is added only after your completion is confirmed.
        <br className="sm:hidden" /> Refreshing or retrying cannot add it twice.
      </p>
    </div>
  );
}
