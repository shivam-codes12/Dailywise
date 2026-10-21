import {
  BookOpen,
  Check,
  Clock3,
  HelpCircle,
  Leaf,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeading } from '../components/ui';
export function AboutPage() {
  return (
    <div className="page-enter max-w-[900px]">
      <PageHeading
        eyebrow="A LITTLE ABOUT DAILYWISE"
        title={
          <>
            Small lessons. <span className="italic text-forest">Useful for life.</span>
          </>
        }
        description="Two minutes of learning can be a lovely way to invest in yourself."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: BookOpen,
            title: 'Learn one little thing',
            text: 'Read a short lesson about everyday maths. Think change, shopping, sharing, and time.',
          },
          {
            icon: Sparkles,
            title: 'Give it a try',
            text: 'Answer three simple questions. There is no timer, and every answer comes with an explanation.',
          },
          {
            icon: Star,
            title: 'Celebrate showing up',
            text: 'Finish your daily challenge to earn 10 demo points. Come back tomorrow to grow your streak.',
          },
        ].map(({ icon: Icon, title, text }, i) => (
          <section key={title} className="panel p-6">
            <span className="flex items-center justify-between text-forest">
              <Icon size={24} strokeWidth={1.5} />
              <span className="text-xs text-muted">0{i + 1}</span>
            </span>
            <h2 className="mb-3 mt-6 font-display text-2xl">{title}</h2>
            <p className="text-sm leading-relaxed text-muted">{text}</p>
          </section>
        ))}
      </div>
      <section className="panel mt-6 divide-y divide-line px-6 sm:px-8">
        {[
          {
            icon: ShieldCheck,
            title: 'Your rewards are clear',
            text: 'You earn 10 points for completing all three questions, even if an answer is wrong. A day can earn one reward. Refreshing or retrying will show the same saved result. Demo points have no cash value and cannot be withdrawn.',
          },
          {
            icon: Clock3,
            title: 'One day, one little lesson',
            text: 'The daily lesson changes at midnight India Standard Time (Asia/Kolkata). Complete lessons on consecutive days to build a streak. Missing a full day resets your current streak. Your total points and longest streak stay.',
          },
          {
            icon: Leaf,
            title: 'Your guest learning space',
            text: 'Your progress is saved to a guest session in this browser for 30 days. Clearing the session cookie or changing browsers starts a new guest. This prototype has no account recovery. Draft answers are saved on this device.',
          },
          {
            icon: HelpCircle,
            title: 'If your connection drops',
            text: 'Keep the page open. Your current answers stay here. Try submitting again when you reconnect. Points appear only after the server confirms your completion, and a retry cannot earn a second reward.',
          },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex gap-4 py-6">
            <Icon className="mt-1 shrink-0 text-forest" size={21} strokeWidth={1.5} />
            <div>
              <h2 className="mb-2 text-sm font-semibold">{title}</h2>
              <p className="text-sm leading-[1.8] text-muted">{text}</p>
            </div>
          </div>
        ))}
      </section>
      <div className="mt-7 flex flex-wrap items-center gap-5">
        <Link to="/" className="btn-primary">
          Find today’s little lesson <Check size={17} />
        </Link>
        <p className="text-xs text-muted">No sign-up. Just a little curiosity.</p>
      </div>
    </div>
  );
}
