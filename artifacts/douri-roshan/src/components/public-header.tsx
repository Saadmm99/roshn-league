import { Activity, BarChart3, CalendarDays, Check, ChevronLeft, ListFilter, Menu, Moon, MoreHorizontal, Newspaper, Sun, Trophy, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { useGetBootstrap, useHealthCheck } from '@workspace/api-client-react';

type ActivePage = 'home' | 'matches' | 'standings';
type Theme = 'light' | 'dark';

const links = [
  { id: 'home' as const, label: 'الرئيسية', icon: BarChart3, href: '/' },
  { id: 'matches' as const, label: 'المباريات', icon: CalendarDays, href: '/matches' },
  { id: 'standings' as const, label: 'الترتيب', icon: ListFilter, href: '/standings' },
];

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3" data-testid="link-shell-brand">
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

function Readiness() {
  const health = useHealthCheck();
  const bootstrap = useGetBootstrap();
  const state = health.isLoading || bootstrap.isLoading ? 'loading' : health.isError || bootstrap.isError ? 'error' : 'ready';
  const label = state === 'ready' ? 'الخدمة متصلة' : state === 'loading' ? 'جارٍ التحقق' : 'الحالة غير متاحة';
  return (
    <span
      data-testid="status-shell-readiness"
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold ${
        state === 'ready'
          ? 'border-[hsl(var(--accent)/.35)] bg-[hsl(var(--accent)/.12)] text-foreground'
          : state === 'error'
            ? 'border-[hsl(var(--destructive)/.25)] bg-[hsl(var(--destructive)/.08)] text-[hsl(var(--destructive))]'
            : 'border-border bg-card text-muted-foreground'
      }`}
    >
      <span className={state === 'loading' ? 'animate-pulse' : ''}>
        {state === 'ready' ? <Check size={12} strokeWidth={2.6} aria-hidden="true" /> : <Activity size={12} aria-hidden="true" />}
      </span>
      {label}
    </span>
  );
}

export function PublicHeader({ active }: { active: ActivePage }) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'light';
    return window.localStorage.getItem('douri-roshan-theme') === 'dark' ? 'dark' : 'light';
  });
  const [moreOpen, setMoreOpen] = useState(false);
  const desktopMoreRef = useRef<HTMLDivElement>(null);
  const mobileMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('douri-roshan-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!moreOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false);
    };
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!desktopMoreRef.current?.contains(target) && !mobileMoreRef.current?.contains(target)) setMoreOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [moreOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-5 px-5 sm:px-8 lg:h-[84px] lg:px-10">
        <Brand />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                data-testid={`link-shell-nav-${item.id}`}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  active === item.id ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground'
                }`}
              >
                <Icon size={15} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
          <Link href="/#updates" data-testid="link-shell-nav-updates" className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground">
            <Newspaper size={15} aria-hidden="true" />
            آخر التحديثات
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Readiness />
          <button
            type="button"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            data-testid="button-shell-toggle-theme"
            aria-label={theme === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع الفاتح'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-[transform,color] duration-200 hover:-translate-y-0.5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {theme === 'light' ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
          </button>
          <div ref={desktopMoreRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              data-testid="button-shell-more"
              aria-expanded={moreOpen}
              aria-label="فتح المزيد"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-[transform,color] duration-200 hover:-translate-y-0.5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {moreOpen ? <X size={16} aria-hidden="true" /> : <MoreHorizontal size={17} aria-hidden="true" />}
            </button>
            {moreOpen ? <MoreMenu /> : null}
          </div>
        </div>
      </div>
      <div className="sr-only" aria-live="polite">الوضع الحالي: {active === 'home' ? 'الرئيسية' : active === 'matches' ? 'المباريات' : 'الترتيب'}</div>
      <nav className="bottom-nav-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-3 pt-2 backdrop-blur-xl lg:hidden" aria-label="تنقل الجوال">
        <div className="mx-auto flex max-w-lg items-center justify-around">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                data-testid={`link-mobile-shell-${item.id}`}
                className={`flex min-w-[72px] flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-semibold transition-colors ${
                  active === item.id ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
                <span className={`h-1 w-1 rounded-full ${active === item.id ? 'bg-[hsl(var(--accent-foreground))]' : 'bg-transparent'}`} />
              </Link>
            );
          })}
          <div ref={mobileMoreRef} className="relative flex min-w-[72px] justify-center">
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              data-testid="button-mobile-shell-more"
              aria-expanded={moreOpen}
              aria-label="فتح المزيد"
              className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-semibold ${moreOpen ? 'text-foreground' : 'text-muted-foreground'}`}
            >
              {moreOpen ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
              <span>المزيد</span>
              <span className="h-1 w-1" />
            </button>
            {moreOpen ? <MoreMenu mobile /> : null}
          </div>
        </div>
      </nav>
    </header>
  );
}

function MoreMenu({ mobile = false }: { mobile?: boolean }) {
  return (
    <div className={`absolute z-40 w-52 rounded-2xl border border-border bg-card p-2 shadow-[var(--shadow-lg)] ${mobile ? 'bottom-16 left-0' : 'left-0 top-12'}`}>
      <Link href="/#updates" data-testid="link-shell-more-updates" className="flex items-center justify-between rounded-xl px-3 py-3 text-xs font-semibold text-foreground hover:bg-secondary">
        آخر التحديثات
        <ChevronLeft size={14} aria-hidden="true" />
      </Link>
      <Link href="/standings" data-testid="link-shell-more-standings" className="flex items-center justify-between rounded-xl px-3 py-3 text-xs font-semibold text-foreground hover:bg-secondary">
        جدول الترتيب
        <ChevronLeft size={14} aria-hidden="true" />
      </Link>
      <div className="mt-1 border-t border-border/70 px-3 py-3 text-[10px] text-muted-foreground">بيانات عامة · دوري روشن</div>
    </div>
  );
}

export function PublicPage({ active, children }: { active: ActivePage; children: ReactNode }) {
  return (
    <div dir="rtl" className="min-h-[100dvh] overflow-x-hidden bg-background pb-24 text-foreground lg:pb-0">
      <PublicHeader active={active} />
      {children}
      <footer className="border-t border-border/70 bg-card/35">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-7 text-[10px] text-muted-foreground sm:px-8 lg:px-10">
          <span>دوري روشن</span>
          <span className="font-mono tracking-[.12em]">ROSHN LEAGUE · PUBLIC</span>
        </div>
      </footer>
    </div>
  );
}