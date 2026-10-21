import {
  ArrowRight,
  BookOpen,
  Check,
  CircleHelp,
  Flame,
  Leaf,
  Sparkles,
  Star,
  Trophy,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { Badge, Progress } from '../../../shared/types';
import { dateLabel, weekDates } from '../utils/dates';

export function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="DailyWise home">
      <span className="brand-mark">
        <BookOpen size={22} strokeWidth={1.8} />
        <Sparkles size={12} className="absolute -right-1 -top-1 text-gold" />
      </span>
      <span className="text-[23px] font-bold tracking-[-1.1px]">
        daily<span className="text-forest">wise</span>
        <span className="text-orange">.</span>
      </span>
    </Link>
  );
}
export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`eyebrow ${className}`}>{children}</p>;
}
export function ArrowLink({
  to,
  children,
  className = '',
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={`inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest transition hover:gap-3 ${className}`}
    >
      {children}
      <ArrowRight size={16} />
    </Link>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="page-title">{title}</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-[15px]">
          {description}
        </p>
      </div>
      {children}
    </div>
  );
}
export function StatPill({
  icon: Icon,
  children,
  gold = false,
}: {
  icon: LucideIcon;
  children: ReactNode;
  gold?: boolean;
}) {
  return (
    <span
      className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold sm:text-sm ${gold ? 'border-[#ecdcc0] bg-[#fff8e8]' : 'border-line bg-white/70'}`}
    >
      <Icon size={16} className={gold ? 'text-[#a46b20]' : 'text-orange'} />
      <span>{children}</span>
    </span>
  );
}
export function WeekStrip({
  date,
  progress,
  compact = false,
}: {
  date: string;
  progress: Progress;
  compact?: boolean;
}) {
  return (
    <div className={`grid grid-cols-7 gap-1.5 ${compact ? 'py-3' : 'py-5'}`}>
      {weekDates(date).map((day) => {
        const done = progress.completedDates.includes(day),
          today = day === date,
          future = day > date;
        return (
          <div
            key={day}
            className="flex min-w-0 flex-col items-center gap-2.5"
            aria-label={`${dateLabel(day)}: ${done ? 'completed' : today ? 'today, not yet completed' : future ? 'upcoming' : 'not completed'}`}
          >
            <span className={`text-[11px] font-medium ${today ? 'text-forest' : 'text-muted'}`}>
              {dateLabel(day, { weekday: 'short' }).slice(0, 3)}
            </span>
            <span
              className={`week-dot ${done ? 'bg-forest text-white' : today ? 'border-2 border-forest bg-sage/60 text-forest' : 'border border-dashed border-[#dcded4] text-[#6c7568]'} ${compact ? 'h-9 w-9 sm:h-10 sm:w-10' : 'h-10 w-10 sm:h-11 sm:w-11'}`}
            >
              {done ? (
                <Check size={18} />
              ) : today ? (
                <span className="h-2 w-2 rounded-full bg-forest" />
              ) : (
                <span className="text-xs">{Number(day.slice(-2))}</span>
              )}
            </span>
            {today && <span className="-mt-1 text-[10px] font-bold text-forest">Today</span>}
          </div>
        );
      })}
    </div>
  );
}
export function BadgeIcon({ badge, size = 'normal' }: { badge: Badge; size?: 'small' | 'normal' }) {
  const Icon = badge.id === 'first' ? Leaf : badge.id === 'three' ? Flame : Trophy;
  return (
    <div
      className={`badge-medal ${badge.earned ? 'border-[#d8dfc3] bg-[#eef1dc] text-forest' : 'border-[#e5e3dc] bg-[#f5f4ef] text-[#9b9e90]'} ${size === 'small' ? 'h-12 w-12' : 'h-16 w-16'}`}
    >
      <Icon size={size === 'small' ? 21 : 27} strokeWidth={1.6} />
      {badge.earned && (
        <span className="absolute -bottom-1 -right-1 rounded-full bg-forest p-0.5 text-white">
          <Check size={11} />
        </span>
      )}
    </div>
  );
}
export function ErrorNotice({
  message,
  retry,
  close,
}: {
  message: string;
  retry?: () => void;
  close?: () => void;
}) {
  return (
    <div
      role="alert"
      className="mb-5 flex items-start gap-3 rounded-xl border border-[#e7d0ae] bg-[#fff7e9] p-4 text-sm text-[#74451f]"
    >
      <CircleHelp className="mt-0.5 shrink-0" size={18} />
      <div className="flex-1">
        <p className="leading-relaxed">{message}</p>
        {retry && (
          <button className="mt-2 min-h-9 font-bold underline underline-offset-4" onClick={retry}>
            Try again
          </button>
        )}
      </div>
      {close && (
        <button onClick={close} aria-label="Dismiss message" className="p-2">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
export function EmptyCard({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-paper/50 p-8 text-center">
      <Star className="mx-auto mb-3 text-gold" size={25} />
      <p className="mx-auto max-w-sm text-sm leading-relaxed text-muted">{children}</p>
    </div>
  );
}
