import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Flame,
  Leaf,
  LockKeyhole,
  Star,
  Trophy,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DailyData } from '../context/DailyContext';
import { BadgeIcon, EmptyCard, Eyebrow, PageHeading, WeekStrip } from '../components/ui';
import { dateLabel } from '../utils/dates';

export function ProgressPage({ data }: { data: DailyData }) {
  const { progress, today } = data;
  return (
    <div className="page-enter">
      <PageHeading
        eyebrow="EVERY LITTLE WIN COUNTS"
        title={
          <>
            Look how far <span className="italic text-forest">you’re growing.</span>
          </>
        }
        description="Your small steps, saved in one place. Keep showing up for yourself."
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            icon: Star,
            value: progress.totalPoints,
            label: 'Total demo points',
            className: 'bg-[#f7edda] text-[#ab8244]',
          },
          {
            icon: Flame,
            value: progress.currentStreak,
            label: 'Current day streak',
            className: 'bg-[#f7e9df] text-[#b57d53]',
          },
          {
            icon: Trophy,
            value: progress.longestStreak,
            label: 'Longest day streak',
            className: 'bg-[#edf0df] text-[#7b8a4a]',
          },
          {
            icon: BookOpen,
            value: progress.completedDays,
            label: 'Lessons completed',
            className: 'bg-[#e6eee4] text-[#67835b]',
          },
        ].map(({ icon: Icon, value, label, className }) => (
          <section key={label} className="panel p-5 sm:p-6">
            <span className={`mb-4 grid h-9 w-9 place-items-center rounded-xl ${className}`}>
              <Icon size={18} strokeWidth={1.5} />
            </span>
            <p className="font-display text-[36px] leading-none">{value}</p>
            <h2 className="mt-2 text-[11px] text-muted">{label}</h2>
          </section>
        ))}
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <section className="panel px-5 pb-2 pt-6 sm:px-7">
          <div className="flex items-center gap-2">
            <CalendarDays size={17} className="text-forest" />
            <h2 className="text-sm font-semibold">Your week of little wins</h2>
          </div>
          <p className="mt-2 text-xs text-muted">
            A completed lesson fills a day. Your week starts on Monday.
          </p>
          <WeekStrip date={today.date} progress={progress} />
        </section>
        <section className="flex items-start gap-4 rounded-[20px] border border-[#dfe5d1] bg-[#edf1e1] p-6">
          <Leaf size={24} className="shrink-0 text-forest" strokeWidth={1.5} />
          <div>
            <h2 className="font-display text-xl">Keep the chain growing</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#59664d]">
              {today.completion
                ? 'Today is done. Come back tomorrow to keep your streak going.'
                : 'Finish today’s lesson to add a little win to your week.'}
            </p>
            <Link
              to={today.completion ? '/result' : '/learn'}
              className="mt-3 inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-forest"
            >
              {today.completion ? 'Review today’s lesson' : 'Find today’s little win'}
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      </div>
      <section className="mt-9" aria-labelledby="badges-heading">
        <Eyebrow>A FEW MILESTONES ALONG THE WAY</Eyebrow>
        <h2 id="badges-heading" className="mb-5 mt-2 font-display text-[27px]">
          Small badges. Well earned.
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {progress.badges.map((badge) => (
            <article key={badge.id} className="panel flex flex-col items-start p-6">
              <div className="flex w-full items-center justify-between">
                <BadgeIcon badge={badge} />
                <span
                  className={`rounded-full px-2.5 py-1.5 text-[9px] font-semibold ${badge.earned ? 'bg-sage text-forest' : 'bg-[#f4f3ee] text-muted'}`}
                >
                  {badge.earned ? (
                    <span className="flex items-center gap-1">
                      <Check size={10} />
                      EARNED
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <LockKeyhole size={10} />
                      TO COME
                    </span>
                  )}
                </span>
              </div>
              <h3 className="mb-2 mt-5 text-sm font-semibold">{badge.title}</h3>
              <p className="text-xs leading-relaxed text-muted">{badge.description}</p>
              <div className="mt-auto w-full pt-5">
                <div className="h-1.5 overflow-hidden rounded-full bg-[#eeeee6]">
                  <div
                    className="h-full rounded-full bg-forest"
                    style={{ width: `${(badge.current / badge.target) * 100}%` }}
                  />
                </div>
                <p className="mt-2 text-[10px] text-muted">
                  {badge.current} / {badge.target}{' '}
                  {badge.id === 'first' ? 'lesson' : 'consecutive days'}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-9" aria-labelledby="history-heading">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 id="history-heading" className="font-display text-[27px]">
            Your little win history
          </h2>
          <span className="text-[10px] text-muted">Every point has a story.</span>
        </div>
        {!progress.history.length ? (
          <EmptyCard>
            Your first entry is waiting for you. Complete today’s lesson and your confirmed reward
            will appear here.
          </EmptyCard>
        ) : (
          <div className="panel divide-y divide-line">
            {progress.history.map((row) => (
              <article key={row.id} className="flex items-center gap-3 px-4 py-5 sm:gap-4 sm:px-6">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sage text-forest">
                  <Check size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-xs font-semibold sm:text-sm">{row.title}</h3>
                  <p className="mt-1.5 text-[10px] text-muted">
                    {dateLabel(row.date, { day: 'numeric', month: 'short', year: 'numeric' })} ·{' '}
                    {row.score}/{row.total} correct
                  </p>
                </div>
                <div className="text-right">
                  <p className="flex items-center gap-1 text-sm font-semibold text-forest">
                    <Star size={13} className="text-gold" />+{row.points}
                  </p>
                  <p className="mt-1 text-[9px] text-muted">CONFIRMED</p>
                </div>
              </article>
            ))}
          </div>
        )}
        <p className="mt-3 text-[10px] leading-relaxed text-muted">
          Demo points have no cash value. Daily rewards reset at midnight IST (Asia/Kolkata).
        </p>
      </section>
    </div>
  );
}
