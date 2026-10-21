import {
  ArrowRight,
  Check,
  Clock3,
  Flame,
  Leaf,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Tag,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DailyData } from '../context/DailyContext';
import { ArrowLink, BadgeIcon, Eyebrow, WeekStrip } from '../components/ui';
import { LearningArt } from '../components/LearningArt';
import { dateLabel } from '../utils/dates';

export function TodayPage({ data }: { data: DailyData }) {
  const { today, progress } = data;
  const completed = Boolean(today.completion);
  const nextBadge = progress.badges.find((badge) => !badge.earned) || progress.badges[2];
  return (
    <div className="page-enter">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow className="flex items-center gap-2">
            <Sun size={14} className="text-orange" />
            YOUR DAILY MOMENT OF GROWTH
          </Eyebrow>
          <h1 className="page-title">
            A little wiser, <span className="italic text-forest">every day.</span>
          </h1>
          <p className="mt-3 text-sm text-muted sm:text-[15px]">
            Useful skills. A few small questions. A little win for you.
          </p>
        </div>
        <span className="hidden rounded-full border border-line bg-white px-3.5 py-2 text-[11px] font-medium text-muted sm:block">
          {dateLabel(today.date, { weekday: 'short', day: 'numeric', month: 'short' })}
        </span>
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_266px]">
        <div className="min-w-0 space-y-5">
          <section
            className="relative overflow-hidden rounded-[22px] border border-[#dde3cf] bg-[#edf1e1]"
            aria-labelledby="daily-title"
          >
            <div className="absolute right-[-80px] top-[-100px] h-[300px] w-[300px] rounded-full border border-[#dce3cd]" />
            <div className="relative grid items-center gap-0 px-6 pb-5 pt-7 sm:grid-cols-[1.12fr_0.88fr] sm:px-8 sm:py-8">
              <div className="z-10">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4ddc4] bg-[#fafbf2] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-forest">
                  <span className="h-1.5 w-1.5 rounded-full bg-forest" />
                  {completed ? 'TODAY’S WIN · COMPLETED' : 'TODAY’S LITTLE LESSON'}
                </span>
                <p className="mb-3 mt-6 text-[11px] font-semibold text-[#56694d]">
                  {today.lesson.topic}
                </p>
                <h2
                  id="daily-title"
                  className="max-w-[330px] font-display text-[36px] leading-[1.08] tracking-[-0.8px] sm:text-[40px]"
                >
                  {today.lesson.title}
                  <span className="text-forest">.</span>
                </h2>
                <p className="mt-4 max-w-[290px] text-[13px] leading-relaxed text-[#62715c]">
                  {today.lesson.description}
                </p>
                <div className="mb-6 mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[10px] font-medium text-[#52654b]">
                  <span className="flex items-center gap-1.5">
                    <Clock3 size={13} />2 minutes
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Star size={13} />
                    10 points
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck size={13} />3 questions
                  </span>
                </div>
                <Link
                  to={completed ? '/result' : '/learn'}
                  className="btn-primary w-full sm:w-auto"
                >
                  {completed ? 'See your little win' : 'Start today’s lesson'}
                  {completed ? <Check size={17} /> : <ArrowRight size={17} />}
                </Link>
              </div>
              <LearningArt className="mx-auto -mb-4 -mt-2 w-[240px] max-w-full sm:mb-0 sm:mt-0 sm:w-[320px] sm:scale-110" />
            </div>
            <div className="relative flex items-center gap-2 border-t border-[#dce3cf] bg-[#e7ecd9]/70 px-6 py-3 text-[10px] text-[#59664f] sm:px-8">
              <Leaf size={13} />
              {completed
                ? 'You showed up for yourself. A new lesson arrives tomorrow.'
                : 'No timer. No pressure. Just one useful thing to learn.'}
            </div>
          </section>
          <section className="panel px-5 pb-1 pt-5 sm:px-6" aria-labelledby="week-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 id="week-heading" className="text-[14px] font-semibold">
                  A little progress, every day
                </h2>
                <p className="mt-1 text-[11px] text-muted">
                  {progress.completedDays
                    ? 'Every completed day is a small promise kept.'
                    : 'Your first little win can start today.'}
                </p>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-[#f7f0e5] px-2.5 py-1.5 text-[10px] font-semibold text-[#815729]">
                <Flame size={12} />
                {progress.currentStreak} day streak
              </span>
            </div>
            <WeekStrip date={today.date} progress={progress} />
          </section>
        </div>
        <aside className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1 xl:content-start">
          <section className="panel p-6">
            <Eyebrow>YOUR NEXT MILESTONE</Eyebrow>
            <div className="mb-4 mt-6">
              <BadgeIcon badge={nextBadge} />
            </div>
            <h2 className="font-display text-[24px] leading-snug">{nextBadge.title}</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              {nextBadge.earned
                ? 'A whole week of little wins. Keep your curiosity growing.'
                : nextBadge.description}
            </p>
            <div className="mb-2 mt-5 flex justify-between text-[10px] text-muted">
              <span>
                {nextBadge.current} of {nextBadge.target}{' '}
                {nextBadge.id === 'first' ? 'lesson' : 'days'}
              </span>
              <span className="font-semibold text-forest">
                {Math.round((nextBadge.current / nextBadge.target) * 100)}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#eeeee6]">
              <div
                className="h-full rounded-full bg-forest transition-[width]"
                style={{ width: `${(nextBadge.current / nextBadge.target) * 100}%` }}
              />
            </div>
            <ArrowLink to="/progress" className="mt-3 text-xs">
              See your progress
            </ArrowLink>
          </section>
          <section className="rounded-[20px] border border-[#eadfcf] bg-[#f7f0e4] p-6">
            <Sparkles size={20} strokeWidth={1.4} className="mb-3 text-[#b98948]" />
            <h2 className="font-display text-xl">Good to know</h2>
            <p className="mt-2 text-xs leading-[1.8] text-[#71634f]">
              You earn points for showing up and finishing. Getting something wrong is part of
              learning.
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-[10px] text-[#74644d]">
              <LockKeyhole size={11} />
              One reward per day. Always clear.
            </div>
          </section>
        </aside>
      </div>
      <section className="mt-9" aria-labelledby="coming-up">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <Eyebrow>KEEP YOUR CURIOSITY GOING</Eyebrow>
            <h2 id="coming-up" className="mt-2 font-display text-[25px] tracking-[-0.4px]">
              Little lessons on the horizon
            </h2>
          </div>
          <span className="hidden text-[10px] text-muted sm:block">
            Something useful, every day
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {today.upcoming.map((lesson, index) => {
            const Icon = index === 0 ? Wallet : index === 1 ? Tag : Clock3;
            return (
              <div
                key={lesson.title}
                className="flex items-center gap-3.5 rounded-2xl border border-line bg-white px-4 py-4"
              >
                <span
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${index === 0 ? 'bg-[#f3eddd] text-[#a28446]' : index === 1 ? 'bg-[#eaf0e3] text-[#668359]' : 'bg-[#f3e9e1] text-[#b17c5e]'}`}
                >
                  <Icon size={20} strokeWidth={1.5} />
                </span>
                <div className="min-w-0">
                  <p className="text-[9px] text-muted">
                    {index === 0 ? 'TOMORROW' : `IN ${index + 1} DAYS`}
                  </p>
                  <h3 className="mt-1 text-xs font-semibold leading-relaxed">{lesson.title}</h3>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
