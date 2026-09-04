import {
  Activity,
  ArrowLeft,
  BarChart3,
  CalendarDays,
  Check,
  ChevronLeft,
  CircleAlert,
  Clock3,
  Database,
  ListFilter,
  Menu,
  Moon,
  MoreHorizontal,
  Newspaper,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { useGetBootstrap, useHealthCheck } from '@workspace/api-client-react';
import {
  homeDataNotice,
  latestResults,
  scorers,
  standings,
  timeline,
  todayMatches,
  type Match,
  upcomingMatches,
  updates,
} from '@/data/home-data';

type Theme = 'light' | 'dark';
type ActiveSection = 'home' | 'matches' | 'standings' | 'scorers' | 'updates';
type MatchTab = 'today' | 'upcoming' | 'results';

const navigation = [
  { id: 'home' as const, label: 'الرئيسية', icon: BarChart3, href: '#home' },
  { id: 'matches' as const, label: 'المباريات', icon: CalendarDays, href: '#matches' },
  { id: 'standings' as const, label: 'الترتيب', icon: ListFilter, href: '#standings' },
  { id: 'scorers' as const, label: 'الهدافون', icon: Trophy, href: '#scorers' },
  { id: 'updates' as const, label: 'آخر التحديثات', icon: Newspaper, href: '#updates' },
];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3" data-testid="link-home-brand">
      <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-[13px] bg-primary shadow-[0_8px_20px_hsl(var(--primary)/.15)]">
        <span className="absolute -right-1 top-1 h-7 w-3 rotate-[34deg] rounded-full border-2 border-[hsl(var(--accent))]" />
        <span className="absolute right-3 top-0 h-10 w-1 rotate-[34deg] bg-[hsl(var(--accent))]" />
        <span className="absolute right-[18px] top-0 h-10 w-1 rotate-[34deg] bg-[hsl(var(--accent)/.55)]" />
      </span>
      <span className="leading-none">
        <span className="block text-[17px] font-bold tracking-[-.05em] text-foreground">دوري روشن</span>
        <span className="mt-1.5 block font-mono text-[8px] font-semibold uppercase tracking-[.24em] text-muted-foreground">Saudi League</span>
      </span>
    </Link>
  );
}

function TeamMark({ team, small = false }: { team: Match['home']; small?: boolean }) {
  return (
    <span
      className={`${small ? 'h-8 w-8 text-xs' : 'h-11 w-11 text-base'} flex shrink-0 items-center justify-center rounded-[14px] border border-border/70 font-semibold text-primary-foreground shadow-[inset_0_-4px_0_hsl(var(--primary)/.12)]`}
      style={{ backgroundColor: team.color }}
      aria-label={`شعار ${team.name}`}
    >
      {team.mark}
    </span>
  );
}

function SectionHeading({
  eyebrow,
  title,
  action,
  actionLabel = 'عرض الكل',
}: {
  eyebrow: string;
  title: string;
  action?: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <p className="field-label">{eyebrow}</p>
        <h2 className="mt-2 text-[25px] font-semibold tracking-[-.055em] text-foreground sm:text-3xl">{title}</h2>
      </div>
      {action ? (
        <button
          type="button"
          onClick={action}
          data-testid={`button-section-${title}`}
          className="hidden items-center gap-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground sm:flex"
        >
          {actionLabel}
          <ChevronLeft size={15} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

function MatchCard({ match }: { match: Match }) {
  return (
    <Link
      href="/#matches"
      data-testid={`link-match-${match.id}`}
      aria-label={`عرض ${match.home.name} ضد ${match.away.name}`}
      className="group block rounded-[22px] border border-border bg-card p-4 shadow-[var(--shadow-xs)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-[hsl(var(--accent)/.55)] hover:shadow-[var(--shadow-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5"
    >
      <div className="flex items-center justify-between gap-3 text-[10px] text-muted-foreground">
        <span className="font-mono uppercase tracking-[.08em]">{match.competition}</span>
        <span className={match.status === 'finished' ? 'text-muted-foreground' : 'font-semibold text-[hsl(var(--primary))]'}>
          {match.dateLabel}
        </span>
      </div>
      <div className="mt-5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
          <TeamMark team={match.home} />
          <span className="truncate text-sm font-semibold text-foreground">{match.home.name}</span>
          {match.homeScore !== undefined ? <span className="font-mono text-xl font-semibold text-foreground">{match.homeScore}</span> : null}
        </div>
        <div className="flex min-w-[66px] flex-col items-center gap-1">
          <span className="font-mono text-xs text-muted-foreground">{match.time}</span>
          <span className="h-px w-8 bg-border transition-[width] duration-200 group-hover:w-12" />
          <span className="text-[10px] font-medium text-muted-foreground">{match.status === 'finished' ? 'النتيجة' : 'موعد المباراة'}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
          <TeamMark team={match.away} />
          <span className="truncate text-sm font-semibold text-foreground">{match.away.name}</span>
          {match.awayScore !== undefined ? <span className="font-mono text-xl font-semibold text-foreground">{match.awayScore}</span> : null}
        </div>
      </div>
      {match.venue ? (
        <div className="mt-5 truncate border-t border-border/70 pt-3 text-center text-[10px] text-muted-foreground">{match.venue}</div>
      ) : null}
    </Link>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center rounded-[22px] border border-dashed border-border bg-card/50 p-6 text-center">
      <CalendarDays size={22} className="text-muted-foreground" aria-hidden="true" />
      <p className="mt-3 text-sm font-semibold text-foreground">لا توجد {label} حالياً</p>
      <p className="mt-1 text-xs leading-6 text-muted-foreground">ستظهر هنا عند وصول البيانات الموثوقة.</p>
    </div>
  );
}

function StatusPill({
  state,
  label,
}: {
  state: 'ready' | 'loading' | 'error';
  label: string;
}) {
  const icon = state === 'ready' ? <Check size={12} strokeWidth={2.6} aria-hidden="true" /> : state === 'error' ? <CircleAlert size={12} aria-hidden="true" /> : <Activity size={12} aria-hidden="true" />;
  return (
    <span
      data-testid="status-api"
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold ${
        state === 'ready'
          ? 'border-[hsl(var(--accent)/.35)] bg-[hsl(var(--accent)/.12)] text-foreground'
          : state === 'error'
            ? 'border-[hsl(var(--destructive)/.25)] bg-[hsl(var(--destructive)/.08)] text-[hsl(var(--destructive))]'
            : 'border-border bg-card text-muted-foreground'
      }`}
    >
      <span className={state === 'loading' ? 'animate-pulse' : ''}>{icon}</span>
      {label}
    </span>
  );
}

function Home() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'light';
    return window.localStorage.getItem('douri-roshan-theme') === 'dark' ? 'dark' : 'light';
  });
  const [activeSection, setActiveSection] = useState<ActiveSection>('home');
  const [matchTab, setMatchTab] = useState<MatchTab>('today');
  const [moreOpen, setMoreOpen] = useState(false);
  const desktopMoreRef = useRef<HTMLDivElement>(null);
  const mobileMoreRef = useRef<HTMLDivElement>(null);
  const healthQuery = useHealthCheck();
  const bootstrapQuery = useGetBootstrap();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('douri-roshan-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!moreOpen) return undefined;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false);
    };
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!desktopMoreRef.current?.contains(target) && !mobileMoreRef.current?.contains(target)) setMoreOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('mousedown', closeOnOutsideClick);
    };
  }, [moreOpen]);

  const apiState = healthQuery.isLoading || bootstrapQuery.isLoading ? 'loading' : healthQuery.isError || bootstrapQuery.isError ? 'error' : 'ready';
  const apiLabel = apiState === 'ready' ? 'الخدمة متصلة' : apiState === 'loading' ? 'جارٍ التحقق' : 'الحالة غير متاحة';
  const phaseLabel = bootstrapQuery.data?.phaseLabel || 'المرحلة الثانية';
  const visibleMatches = matchTab === 'today' ? todayMatches : matchTab === 'upcoming' ? upcomingMatches : latestResults;

  const jumpTo = (section: ActiveSection, href: string) => {
    setActiveSection(section);
    setMoreOpen(false);
    if (href === '#matches') setMatchTab('today');
  };

  return (
    <div dir="rtl" className="min-h-[100dvh] overflow-x-hidden bg-background pb-24 text-foreground lg:pb-0">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-5 px-5 sm:px-8 lg:h-[84px] lg:px-10">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => jumpTo(item.id, item.href)}
                  data-testid={`link-nav-${item.id}`}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                    activeSection === item.id ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground'
                  }`}
                >
                  <Icon size={15} aria-hidden="true" />
                  {item.label}
                </a>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <StatusPill state={apiState} label={apiLabel} />
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              data-testid="button-toggle-theme"
              aria-label={theme === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع الفاتح'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-[transform,color] duration-200 hover:-translate-y-0.5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {theme === 'light' ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
            </button>
            <div ref={desktopMoreRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setMoreOpen((open) => !open)}
                data-testid="button-open-more"
                aria-expanded={moreOpen}
                aria-label="فتح المزيد"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-[transform,color] duration-200 hover:-translate-y-0.5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {moreOpen ? <X size={16} aria-hidden="true" /> : <MoreHorizontal size={17} aria-hidden="true" />}
              </button>
              {moreOpen ? (
                <div className="absolute left-0 top-12 z-40 w-52 rounded-2xl border border-border bg-card p-2 shadow-[var(--shadow-lg)]">
                  <a
                    href="#updates"
                    onClick={() => jumpTo('updates', '#updates')}
                    data-testid="link-more-updates"
                    className="flex items-center justify-between rounded-xl px-3 py-3 text-xs font-semibold text-foreground hover:bg-secondary"
                  >
                    آخر التحديثات
                    <ArrowLeft size={14} aria-hidden="true" />
                  </a>
                  <a
                    href="#standings"
                    onClick={() => jumpTo('standings', '#standings')}
                    data-testid="link-more-standings"
                    className="flex items-center justify-between rounded-xl px-3 py-3 text-xs font-semibold text-foreground hover:bg-secondary"
                  >
                    جدول الترتيب
                    <ArrowLeft size={14} aria-hidden="true" />
                  </a>
                  <div className="mt-1 border-t border-border/70 px-3 py-3 text-[10px] text-muted-foreground">{homeDataNotice}</div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 pb-10 pt-5 sm:px-8 sm:pt-8 lg:px-10 lg:pt-10">
        <section id="home" className="scroll-mt-24">
          <div className="relative isolate overflow-hidden rounded-[28px] bg-primary px-6 py-8 text-primary-foreground shadow-[0_24px_60px_hsl(var(--primary)/.14)] sm:px-10 sm:py-10 lg:min-h-[360px] lg:px-14 lg:py-12">
            <div className="pointer-events-none absolute -left-28 -top-36 -z-10 h-[430px] w-[430px] rounded-full border-[40px] border-[hsl(var(--accent)/.08)]" />
            <div className="pointer-events-none absolute bottom-[-170px] right-[35%] -z-10 h-[470px] w-[470px] rounded-full border border-[hsl(var(--accent)/.15)]" />
            <div className="grid items-end gap-10 lg:grid-cols-[1fr_350px]">
              <div>
                <div className="flex items-center gap-3 text-[hsl(var(--accent))]">
                  <span className="font-mono text-[10px] font-semibold tracking-[.22em]">ROSHN LEAGUE / 02</span>
                  <span className="h-px w-10 bg-[hsl(var(--accent)/.55)]" />
                  <span className="text-[11px] text-primary-foreground/55">الواجهة العامة</span>
                </div>
                <h1 className="mt-7 max-w-[720px] text-[2.65rem] font-semibold leading-[1.12] tracking-[-.07em] sm:text-6xl lg:text-[68px]">
                  كل ما يهمك في
                  <br />
                  <span className="text-[hsl(var(--accent))]">دوري روشن.</span>
                </h1>
                <p className="mt-5 max-w-[540px] text-sm leading-8 text-primary-foreground/65 sm:text-base">
                  قراءة سريعة وواضحة ليوم الدوري، من أول صافرة إلى آخر تحديث.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-[10px] text-primary-foreground/50">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--accent))]" />
                    {phaseLabel}
                  </span>
                  <span className="font-mono tracking-[.08em]">{homeDataNotice}</span>
                </div>
              </div>
              <div className="rounded-[22px] border border-primary-foreground/10 bg-primary-foreground/[.06] p-5 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="field-label text-primary-foreground/45">مباراة اليوم</p>
                    <p className="mt-2 text-xs font-medium text-primary-foreground/80">{todayMatches[0].competition}</p>
                  </div>
                  <span className="rounded-full bg-[hsl(var(--accent)/.15)] px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[hsl(var(--accent))]">
                    {todayMatches[0].time}
                  </span>
                </div>
                <div className="mt-6 flex items-center justify-between gap-3">
                  <div className="flex flex-1 flex-col items-center gap-2 text-center">
                    <TeamMark team={todayMatches[0].home} small />
                    <span className="text-xs font-semibold text-primary-foreground">{todayMatches[0].home.name}</span>
                  </div>
                  <span className="font-mono text-xs text-primary-foreground/40">VS</span>
                  <div className="flex flex-1 flex-col items-center gap-2 text-center">
                    <TeamMark team={todayMatches[0].away} small />
                    <span className="text-xs font-semibold text-primary-foreground">{todayMatches[0].away.name}</span>
                  </div>
                </div>
                <a
                  href="#matches"
                  onClick={() => jumpTo('matches', '#matches')}
                  data-testid="link-hero-match"
                  className="mt-6 flex items-center justify-center gap-2 border-t border-primary-foreground/10 pt-4 text-[11px] font-semibold text-[hsl(var(--accent))]"
                >
                  برنامج اليوم
                  <ArrowLeft size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="matches" className="scroll-mt-24 pt-12 sm:pt-16">
          <SectionHeading eyebrow="على أرض الملعب" title="المباريات" action={() => jumpTo('matches', '#matches')} />
          <div className="no-scrollbar mb-5 flex max-w-full gap-2 overflow-x-auto pb-1">
            {([
              ['today', 'اليوم'],
              ['upcoming', 'القادمة'],
              ['results', 'النتائج'],
            ] as const).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMatchTab(tab)}
                data-testid={`button-match-tab-${tab}`}
                className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                  matchTab === tab ? 'bg-primary text-primary-foreground' : 'border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {visibleMatches.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {visibleMatches.map((match) => <MatchCard key={match.id} match={match} />)}
            </div>
          ) : (
            <EmptyState label={matchTab === 'today' ? 'مباريات اليوم' : matchTab === 'upcoming' ? 'المباريات القادمة' : 'النتائج'} />
          )}
        </section>

        <section className="grid gap-5 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_.95fr]">
          <div id="standings" className="scroll-mt-24 rounded-[24px] border border-border bg-card p-5 shadow-[var(--shadow-xs)] sm:p-7">
            <SectionHeading eyebrow="الصورة الكبيرة" title="ترتيب الدوري" action={() => jumpTo('standings', '#standings')} />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[430px] text-right">
                <thead>
                  <tr className="border-b border-border text-[10px] font-medium text-muted-foreground">
                    <th className="pb-3 pr-2 font-medium">#</th>
                    <th className="pb-3 font-medium">الفريق</th>
                    <th className="pb-3 text-center font-medium">لعب</th>
                    <th className="pb-3 text-center font-medium">نقاط</th>
                    <th className="pb-3 text-left font-medium">آخر ٣</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((row) => (
                    <tr key={row.team.name} className="border-b border-border/60 last:border-0">
                      <td className="py-3.5 pr-2 font-mono text-xs text-muted-foreground">{row.rank.toString().padStart(2, '0')}</td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-2.5">
                          <TeamMark team={row.team} small />
                          <span className="text-xs font-semibold text-foreground">{row.team.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 text-center font-mono text-xs text-muted-foreground">{row.played}</td>
                      <td className="py-3.5 text-center font-mono text-sm font-semibold text-foreground">{row.points}</td>
                      <td className="py-3.5 text-left">
                        <div className="flex justify-end gap-1" aria-label={`آخر نتائج ${row.team.name}`}>
                          {row.form.map((result, index) => (
                            <span key={`${row.team.name}-${index}`} className={`flex h-5 w-5 items-center justify-center rounded-md text-[9px] font-semibold ${result === 'ف' ? 'bg-[hsl(var(--accent)/.28)] text-foreground' : result === 'ت' ? 'bg-secondary text-muted-foreground' : 'bg-[hsl(var(--destructive)/.12)] text-[hsl(var(--destructive))]'}`}>
                              {result}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex items-center gap-3 text-[10px] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--accent))]" />
              {homeDataNotice}
            </div>
          </div>

          <div id="scorers" className="scroll-mt-24 rounded-[24px] border border-border bg-card p-5 shadow-[var(--shadow-xs)] sm:p-7">
            <SectionHeading eyebrow="الأكثر تأثيراً" title="الهدافون" action={() => jumpTo('scorers', '#scorers')} />
            <div className="space-y-1">
              {scorers.map((player) => (
                <div key={player.name} className="flex items-center gap-3 border-b border-border/60 py-4 last:border-0">
                  <span className="w-5 font-mono text-xs text-muted-foreground">{player.rank.toString().padStart(2, '0')}</span>
                  <TeamMark team={player.team} small />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{player.name}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">{player.team.name}</p>
                  </div>
                  <div className="text-left">
                    <span className="font-mono text-xl font-semibold text-foreground">{player.goals}</span>
                    <span className="mr-1 text-[10px] text-muted-foreground">هدف</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 text-[10px] text-muted-foreground">
              <Trophy size={13} aria-hidden="true" />
              أرقام نموذجية قابلة للاستبدال
            </div>
          </div>
        </section>

        <section id="updates" className="scroll-mt-24 pt-12 sm:pt-16">
          <div className="grid gap-5 lg:grid-cols-[.95fr_1.05fr]">
            <div>
              <SectionHeading eyebrow="على رادار روشن" title="آخر التحديثات" action={() => jumpTo('updates', '#updates')} />
              <div className="space-y-3">
                {updates.map((update) => (
                  <article key={update.id} className="group rounded-[20px] border border-border bg-card p-5 shadow-[var(--shadow-xs)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]">
                    <div className="flex items-start gap-3">
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: update.tone === 'gold' ? 'hsl(39 54% 51%)' : update.tone === 'green' ? 'hsl(159 46% 26%)' : 'hsl(42 18% 60%)' }} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <p className="field-label">{update.category}</p>
                          <span className="text-[10px] text-muted-foreground">{update.time}</span>
                        </div>
                        <h3 className="mt-2 text-sm font-semibold leading-7 text-foreground">{update.title}</h3>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] bg-secondary/60 p-5 sm:p-7">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="field-label text-[hsl(var(--primary))]">الملخص اليومي</p>
                  <h2 className="mt-2 text-[25px] font-semibold tracking-[-.055em] text-foreground sm:text-3xl">وش صار اليوم؟</h2>
                </div>
                <Clock3 size={22} className="mt-1 text-muted-foreground" aria-hidden="true" />
              </div>
              <div className="relative mt-7 space-y-0">
                <span className="absolute bottom-7 right-[5px] top-2 w-px bg-border" />
                {timeline.map((event, index) => (
                  <div key={event.id} className="relative flex gap-4 pb-7 last:pb-0">
                    <span className={`relative z-10 mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 border-secondary ${index === 1 ? 'bg-primary' : 'bg-[hsl(var(--accent))]'}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-xs font-semibold text-foreground">{event.time}</span>
                        <span className="text-[10px] text-muted-foreground">{event.label}</span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-foreground">{event.title}</p>
                      <p className="mt-1 text-xs leading-6 text-muted-foreground">{event.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-7 border-t border-border/70 pt-4 text-[10px] text-muted-foreground">{homeDataNotice} · توقيت الرياض</div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70 bg-card/35">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-7 text-[10px] text-muted-foreground sm:px-8 lg:px-10">
          <span>دوري روشن</span>
          <span className="font-mono tracking-[.12em]">PHASE 02 · PUBLIC HOME</span>
        </div>
      </footer>

      <nav className="bottom-nav-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-3 pt-2 backdrop-blur-xl lg:hidden" aria-label="تنقل الجوال">
        <div className="mx-auto flex max-w-lg items-center justify-around">
          {navigation.slice(0, 4).map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => jumpTo(item.id, item.href)}
                data-testid={`link-mobile-nav-${item.id}`}
                className={`flex min-w-[64px] flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-semibold transition-colors ${
                  activeSection === item.id ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
                {activeSection === item.id ? <span className="h-1 w-1 rounded-full bg-[hsl(var(--accent-foreground))]" /> : <span className="h-1 w-1" />}
              </a>
            );
          })}
          <div ref={mobileMoreRef} className="relative flex min-w-[64px] justify-center sm:hidden">
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              data-testid="button-mobile-more"
              aria-expanded={moreOpen}
              className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-semibold ${moreOpen ? 'text-foreground' : 'text-muted-foreground'}`}
            >
              {moreOpen ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
              <span>المزيد</span>
              <span className="h-1 w-1" />
            </button>
            {moreOpen ? (
              <div className="absolute bottom-16 left-0 w-48 rounded-2xl border border-border bg-card p-2 shadow-[var(--shadow-lg)]">
                <a href="#updates" onClick={() => jumpTo('updates', '#updates')} data-testid="link-mobile-more-updates" className="flex items-center justify-between rounded-xl px-3 py-3 text-xs font-semibold hover:bg-secondary">
                  آخر التحديثات
                  <ArrowLeft size={14} aria-hidden="true" />
                </a>
                <a href="#standings" onClick={() => jumpTo('standings', '#standings')} data-testid="link-mobile-more-standings" className="flex items-center justify-between rounded-xl px-3 py-3 text-xs font-semibold hover:bg-secondary">
                  جدول الترتيب
                  <ArrowLeft size={14} aria-hidden="true" />
                </a>
                <div className="mt-1 border-t border-border/70 px-3 py-3 text-[10px] text-muted-foreground">{homeDataNotice}</div>
              </div>
            ) : null}
          </div>
        </div>
      </nav>
    </div>
  );
}

export default Home;