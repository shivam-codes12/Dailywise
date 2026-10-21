import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CircleHelp,
  Flame,
  Home,
  Leaf,
  ShieldCheck,
  Sparkles,
  Star,
  WifiOff,
} from 'lucide-react';
import { useDaily } from './context/DailyContext';
import { Brand, ErrorNotice, StatPill } from './components/ui';
import { TodayPage } from './pages/TodayPage';
import { LearnPage } from './pages/LearnPage';
import { ResultPage } from './pages/ResultPage';
import { ProgressPage } from './pages/ProgressPage';
import { AboutPage } from './pages/AboutPage';
import { dateLabel } from './utils/dates';

const navigation = [
  { to: '/', label: 'Today', icon: Home },
  { to: '/progress', label: 'My progress', icon: BarChart3 },
  { to: '/about', label: 'How it works', icon: CircleHelp },
];
export function App() {
  const { data, error, refreshing, refresh } = useDaily();
  const { pathname } = useLocation();
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    window.scrollTo(0, 0);
    const label =
      pathname === '/'
        ? 'Today'
        : pathname === '/progress'
          ? 'My progress'
          : pathname === '/learn'
            ? 'Daily lesson'
            : pathname === '/result'
              ? 'Your little win'
              : 'How it works';
    document.title = `${label} · DailyWise`;
  }, [pathname]);
  useEffect(() => {
    const online = () => setOffline(false),
      offlineEvent = () => setOffline(true);
    window.addEventListener('online', online);
    window.addEventListener('offline', offlineEvent);
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offlineEvent);
    };
  }, []);
  return (
    <div className="min-h-screen">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-white p-4 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[220px] flex-col border-r border-line bg-[#f4f5ed] px-5 py-9 lg:flex xl:w-[240px]">
        <div className="px-2">
          <Brand />
          <p className="mt-3 pl-0.5 text-[10px] tracking-[0.1em] text-muted">
            LITTLE LESSONS. EVERYDAY WINS.
          </p>
        </div>
        <nav className="mt-12 space-y-2" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className="nav-item">
              <Icon size={18} strokeWidth={1.7} />
              {label}
              {to === '/' && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-forest" />}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl border border-[#dfe5d4] bg-[#ecf0e2] p-5">
          <div className="mb-3 flex gap-1 text-forest">
            <Sparkles size={22} />
            <span className="mt-2 h-1 w-1 rounded-full bg-gold" />
          </div>
          <p className="font-display text-xl leading-snug">
            Small steps.
            <br />A wiser you.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            You don’t need hours.
            <br />
            Just a little curiosity.
          </p>
          <Link
            to="/about"
            className="mt-4 inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-forest"
          >
            Meet DailyWise <ArrowUpRight size={13} />
          </Link>
        </div>
        <div className="mt-6 flex items-center gap-2 px-2 text-[10px] text-muted">
          <ShieldCheck size={13} />
          Made for learning, at your pace.
        </div>
      </aside>
      <div className="lg:ml-[220px] xl:ml-[240px]">
        <header className="border-b border-line bg-paper/95 px-5 sm:px-8 xl:px-12">
          <div className="mx-auto flex h-[80px] max-w-[1180px] items-center justify-between gap-3 sm:h-[88px]">
            <div className="lg:hidden">
              <Brand />
            </div>
            <div className="hidden lg:block">
              <p className="eyebrow">A GOOD DAY TO LEARN SOMETHING</p>
              <p className="mt-1.5 text-xs text-muted">
                {data
                  ? dateLabel(data.today.date, { weekday: 'long', day: 'numeric', month: 'long' })
                  : 'Your everyday learning space'}
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <StatPill icon={Flame}>
                {data ? data.progress.currentStreak : '—'}
                <span className="hidden sm:inline"> day streak</span>
              </StatPill>
              <StatPill icon={Star} gold>
                {data ? data.progress.totalPoints : '—'}
                <span className="hidden sm:inline"> points</span>
              </StatPill>
              <span
                className="ml-1 hidden h-9 w-9 items-center justify-center rounded-full border border-[#d9decd] bg-[#e9eddf] text-xs font-bold text-forest sm:flex"
                aria-label="Guest learner"
              >
                G
              </span>
            </div>
          </div>
        </header>
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto max-w-[1276px] px-5 pb-28 pt-7 outline-none sm:px-8 sm:pt-10 lg:pb-8 xl:px-12"
        >
          {offline && (
            <div
              role="status"
              className="mb-5 flex items-center gap-2 rounded-xl bg-[#f2e9d9] px-4 py-3 text-sm text-[#79532d]"
            >
              <WifiOff size={17} />
              You’re offline. Keep learning; reconnect to confirm your reward.
            </div>
          )}
          {error && (
            <ErrorNotice
              message={error}
              retry={() => {
                void refresh();
              }}
            />
          )}
          {pathname === '/about' ? (
            <AboutPage />
          ) : !data ? (
            <div aria-live="polite" className="py-14 text-center">
              <BookOpen size={32} className="mx-auto mb-4 text-forest" />
              <h1 className="font-display text-3xl">
                {refreshing ? 'A little learning is on its way.' : 'Let’s get you connected.'}
              </h1>
              <p className="mt-3 text-sm text-muted">
                {refreshing
                  ? 'Preparing today’s lesson and your progress…'
                  : 'Use Try again above to open your daily lesson.'}
              </p>
            </div>
          ) : (
            <Routes>
              <Route path="/" element={<TodayPage data={data} />} />
              <Route
                path="/learn"
                element={
                  <LearnPage key={`${data.session.guestId}-${data.today.date}`} data={data} />
                }
              />
              <Route path="/result" element={<ResultPage data={data} />} />
              <Route path="/progress" element={<ProgressPage data={data} />} />
              <Route
                path="*"
                element={
                  <div className="py-14 text-center">
                    <h1 className="font-display text-3xl">Let’s find your way back.</h1>
                    <Link className="btn-primary mt-6" to="/">
                      Back to Today
                    </Link>
                  </div>
                }
              />
            </Routes>
          )}
          <footer className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-line pt-5 text-[10px] leading-relaxed text-muted sm:flex-row sm:items-center">
            <span className="flex items-center gap-1.5">
              <Leaf size={12} />A little learning goes a long way.
            </span>
            <span>
              Demo points have no cash value. <span className="hidden sm:inline">· </span>
              <Link to="/about" className="underline decoration-[#c5cbbd] underline-offset-2">
                About your progress
              </Link>
            </span>
          </footer>
        </main>
      </div>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-line bg-[#faf9f5] pb-[max(8px,env(safe-area-inset-bottom))] pt-2 lg:hidden"
      >
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex min-h-12 flex-col items-center justify-center gap-1 text-[10px] ${isActive ? 'font-bold text-forest' : 'text-muted'}`
            }
          >
            <Icon size={20} strokeWidth={1.7} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
