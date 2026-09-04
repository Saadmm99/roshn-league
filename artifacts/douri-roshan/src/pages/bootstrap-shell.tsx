import {
  Activity,
  ArrowLeft,
  BarChart3,
  CalendarDays,
  ChevronLeft,
  CircleAlert,
  CircleDashed,
  Clock3,
  Home,
  ListOrdered,
  Menu,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'wouter';
import { useGetBootstrap, useHealthCheck } from '@workspace/api-client-react';

export type PublicPage = 'home' | 'matches' | 'standings' | 'teams' | 'more';

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'douri-roshan-theme';

const navItems: Array<{
  href: string;
  page: PublicPage;
  label: string;
  icon: typeof Home;
}> = [
  { href: '/', page: 'home', label: 'الرئيسية', icon: Home },
  { href: '/matches', page: 'matches', label: 'المباريات', icon: CalendarDays },
  { href: '/standings', page: 'standings', label: 'الترتيب', icon: ListOrdered },
  { href: '/teams', page: 'teams', label: 'الفرق', icon: Users },
];

function valueOrFallback(value: string | number | undefined, fallback: string) {
  return value === undefined || value === '' ? fallback : String(value);
}

function Brand() {
  return (
    <Link href="/" className="brand-lockup" data-testid="link-brand-home" aria-label="العودة إلى الرئيسية">
      <span className="brand-mark" aria-hidden="true">
        <span className="brand-mark-line brand-mark-line-one" />
        <span className="brand-mark-line brand-mark-line-two" />
        <span className="brand-mark-ring" />
      </span>
      <span className="brand-copy">
        <strong>دوري روشن</strong>
        <small>SAUDI LEAGUE</small>
      </span>
    </Link>
  );
}

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return 'light';
  });

  function toggleTheme() {
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    document.documentElement.style.colorScheme = nextTheme;
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    setTheme(nextTheme);
  }

  const label = theme === 'dark' ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن';

  return (
    <button
      type="button"
      className="icon-button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      data-testid="button-toggle-theme"
    >
      {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  );
}

function Header({ activePage }: { activePage: PublicPage }) {
  return (
    <header className="site-header">
      <div className="page-container header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="التنقل الرئيسي">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.page}
                href={item.href}
                className={`desktop-nav-link ${activePage === item.page ? 'is-active' : ''}`}
                data-testid={`link-nav-${item.page}`}
              >
                <Icon size={16} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <Link href="/more" className="icon-button mobile-menu" aria-label="فتح المزيد" title="المزيد" data-testid="link-header-more">
            <Menu size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}

function BottomNavigation({ activePage }: { activePage: PublicPage }) {
  return (
    <nav className="bottom-nav" aria-label="التنقل السفلي">
      <div className="bottom-nav-inner">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.page}
              href={item.href}
              className={`bottom-nav-link ${activePage === item.page ? 'is-active' : ''}`}
              aria-current={activePage === item.page ? 'page' : undefined}
              data-testid={`link-bottom-nav-${item.page}`}
            >
              <Icon size={19} strokeWidth={activePage === item.page ? 2.4 : 1.8} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <Link
          href="/more"
          className={`bottom-nav-link ${activePage === 'more' ? 'is-active' : ''}`}
          aria-current={activePage === 'more' ? 'page' : undefined}
          data-testid="link-bottom-nav-more"
        >
          <Menu size={19} strokeWidth={activePage === 'more' ? 2.4 : 1.8} aria-hidden="true" />
          <span>المزيد</span>
        </Link>
      </div>
    </nav>
  );
}

function PublicShell({
  activePage,
  children,
  loading = false,
}: {
  activePage: PublicPage;
  children: ReactNode;
  loading?: boolean;
}) {
  return (
    <div className="app-frame" dir="rtl" aria-busy={loading}>
      <Header activePage={activePage} />
      <div className="app-content">{children}</div>
      <BottomNavigation activePage={activePage} />
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2>{title}</h2>
      </div>
      {action}
    </div>
  );
}

function EmptyState({
  icon: Icon = CircleDashed,
  title,
  description,
  action,
}: {
  icon?: typeof CircleDashed;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state" data-testid="state-empty">
      <span className="empty-icon"><Icon size={22} aria-hidden="true" /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

function StatusPill({ label, healthy = true }: { label: string; healthy?: boolean }) {
  return (
    <span className={`status-pill ${healthy ? 'is-healthy' : 'is-warning'}`}>
      <span className="status-dot" aria-hidden="true" />
      {label}
    </span>
  );
}

function LoadingState({ activePage }: { activePage: PublicPage }) {
  return (
    <PublicShell activePage={activePage} loading>
      <main className="page-container page-main" aria-label="جاري تحميل دوري روشن" data-testid="state-loading">
        <div className="skeleton skeleton-kicker" />
        <div className="skeleton skeleton-hero-title" />
        <div className="skeleton skeleton-hero-copy" />
        <div className="skeleton-grid">
          <div className="skeleton skeleton-card-large" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
        </div>
      </main>
    </PublicShell>
  );
}

function ErrorState({
  onRetry,
  activePage,
  healthFailed,
  bootstrapFailed,
}: {
  onRetry: () => void;
  activePage: PublicPage;
  healthFailed: boolean;
  bootstrapFailed: boolean;
}) {
  const message = healthFailed && bootstrapFailed
    ? 'تعذّر الاتصال بخدمة دوري روشن وقراءة بيانات البداية.'
    : healthFailed
      ? 'خدمة الدوري لا تستجيب الآن.'
      : 'تعذّر قراءة إعدادات المنصة.';

  return (
    <PublicShell activePage={activePage}>
      <main className="page-container page-main page-main-centered">
        <div className="error-card" role="alert" data-testid="state-error">
          <span className="error-icon"><CircleAlert size={23} aria-hidden="true" /></span>
          <p className="eyebrow">نعود قريبًا</p>
          <h1>تعذّر تحميل الصفحة</h1>
          <p>{message} جرّب المحاولة مرة أخرى بعد لحظات.</p>
          <button type="button" className="primary-button" onClick={onRetry} data-testid="button-retry-bootstrap">
            <RefreshCw size={17} aria-hidden="true" />
            المحاولة مرة أخرى
          </button>
        </div>
      </main>
    </PublicShell>
  );
}

function Hero({ siteName, status }: { siteName: string; status: string }) {
  return (
    <section className="home-hero">
      <div className="hero-orbit hero-orbit-one" />
      <div className="hero-orbit hero-orbit-two" />
      <div className="hero-content">
        <div className="hero-topline">
          <span className="hero-kicker"><Sparkles size={14} aria-hidden="true" /> موسم جديد، قصة تتجدد</span>
          <StatusPill label={status} />
        </div>
        <h1>كل ما يهمك عن<br /><span>دوري روشن.</span></h1>
        <p>
          تابع المباريات، النتائج، ترتيب الفرق وآخر أخبار الدوري السعودي من مكان واحد.
        </p>
        <div className="hero-actions">
          <Link href="/matches" className="primary-button" data-testid="link-hero-matches">
            استكشف المباريات
            <ArrowLeft size={17} aria-hidden="true" />
          </Link>
          <span className="hero-season"><span className="hero-season-mark" /> {siteName}</span>
        </div>
      </div>
      <div className="hero-numeric" aria-hidden="true">
        <span>01</span>
        <small>ROSHN<br />LEAGUE</small>
      </div>
    </section>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
  detail,
  testId,
}: {
  href: string;
  icon: typeof CalendarDays;
  label: string;
  detail: string;
  testId: string;
}) {
  return (
    <Link href={href} className="quick-link" data-testid={testId}>
      <span className="quick-link-icon"><Icon size={19} aria-hidden="true" /></span>
      <span className="quick-link-copy"><strong>{label}</strong><small>{detail}</small></span>
      <ChevronLeft className="quick-link-arrow" size={17} aria-hidden="true" />
    </Link>
  );
}

function HomePage({
  siteName,
  phaseLabel,
  status,
}: {
  siteName: string;
  phaseLabel: string;
  status: string;
}) {
  return (
    <main className="page-container page-main">
      <Hero siteName={siteName} status={status} />

      <section className="quick-links" aria-label="الوصول السريع">
        <QuickLink href="/matches" icon={CalendarDays} label="المباريات" detail="القادمة والنتائج" testId="link-quick-matches" />
        <QuickLink href="/standings" icon={ListOrdered} label="الترتيب" detail="ترتيب الدوري" testId="link-quick-standings" />
        <QuickLink href="/teams" icon={Users} label="الفرق" detail="تعرّف على الأندية" testId="link-quick-teams" />
      </section>

      <div className="home-grid">
        <section className="surface-card next-match-card">
          <SectionHeading eyebrow="على الموعد" title="المباراة القادمة" action={<Link href="/matches" className="text-link" data-testid="link-next-match-all">كل المباريات <ChevronLeft size={15} /></Link>} />
          <EmptyState
            icon={Clock3}
            title="لا توجد مباريات منشورة بعد"
            description="ستظهر هنا أقرب مباراة فور توفر جدول الموسم."
            action={<span className="inline-note"><Activity size={14} aria-hidden="true" /> {phaseLabel}</span>}
          />
        </section>

        <section className="surface-card league-card">
          <SectionHeading eyebrow="نظرة سريعة" title="الدوري الآن" />
          <div className="league-status">
            <span className="league-status-icon"><ShieldCheck size={21} aria-hidden="true" /></span>
            <div><strong>نجهّز تجربة الدوري</strong><span>البيانات الرسمية ستظهر هنا قريبًا</span></div>
          </div>
          <div className="league-card-footer">
            <span>حالة المنصة</span>
            <strong data-testid="status-home-health">{status}</strong>
          </div>
        </section>
      </div>

      <section className="surface-card updates-card">
        <SectionHeading eyebrow="آخر المستجدات" title="تحديثات الدوري" action={<Link href="/more" className="text-link" data-testid="link-updates-more">عرض المزيد <ChevronLeft size={15} /></Link>} />
        <EmptyState
          icon={BarChart3}
          title="لا توجد تحديثات حتى الآن"
          description="سنشاركك الأخبار والنتائج أولًا بأول عند بدء الموسم."
        />
      </section>
    </main>
  );
}

function InnerPage({
  activePage,
  icon: Icon,
  eyebrow,
  title,
  description,
  emptyTitle,
  emptyDescription,
}: {
  activePage: PublicPage;
  icon: typeof CalendarDays;
  eyebrow: string;
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
}) {
  return (
    <main className="page-container page-main inner-page">
      <div className="inner-page-heading">
        <span className="page-icon"><Icon size={21} aria-hidden="true" /></span>
        <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>
      </div>
      <section className="surface-card inner-page-card">
        <EmptyState icon={Icon} title={emptyTitle} description={emptyDescription} />
      </section>
      {activePage === 'more' ? (
        <section className="surface-card about-card">
          <p className="eyebrow">عن المنصة</p>
          <h2>دوري روشن، أقرب لك</h2>
          <p>منصة عربية لمتابعة تفاصيل الدوري السعودي بوضوح وبساطة، على الجوال وسطح المكتب.</p>
        </section>
      ) : null}
    </main>
  );
}

function PageContent({
  page,
  siteName,
  phaseLabel,
  status,
}: {
  page: PublicPage;
  siteName: string;
  phaseLabel: string;
  status: string;
}) {
  if (page === 'home') {
    return <HomePage siteName={siteName} phaseLabel={phaseLabel} status={status} />;
  }

  const content: Record<Exclude<PublicPage, 'home'>, {
    icon: typeof CalendarDays;
    eyebrow: string;
    title: string;
    description: string;
    emptyTitle: string;
    emptyDescription: string;
  }> = {
    matches: {
      icon: CalendarDays,
      eyebrow: 'روزنامة الدوري',
      title: 'المباريات',
      description: 'تابع القادمة، النتائج والمباريات المباشرة في مكان واحد.',
      emptyTitle: 'لا توجد مباريات متاحة',
      emptyDescription: `لم يبدأ نشر جدول الموسم بعد. ${phaseLabel}`,
    },
    standings: {
      icon: ListOrdered,
      eyebrow: 'الصورة الكاملة',
      title: 'ترتيب الدوري',
      description: 'كل نقطة تصنع فرقًا. نعرض لك الترتيب بمجرد توفر البيانات.',
      emptyTitle: 'الترتيب غير متاح بعد',
      emptyDescription: 'سيظهر جدول الترتيب مع أول تحديث رسمي للموسم.',
    },
    teams: {
      icon: Users,
      eyebrow: 'أندية روشن',
      title: 'الفرق',
      description: 'اكتشف أندية الدوري وقصصها ولاعبيها.',
      emptyTitle: 'لم تُضف الفرق بعد',
      emptyDescription: 'نعمل على تجهيز دليل الفرق ليكون مرجعك السريع.',
    },
    more: {
      icon: Menu,
      eyebrow: 'كل التفاصيل',
      title: 'المزيد',
      description: 'أدوات ومعلومات إضافية لتجربة متابعة متكاملة.',
      emptyTitle: 'المزيد قادم قريبًا',
      emptyDescription: 'سنضيف الإحصاءات والأخبار والتنبيهات في الخطوات القادمة.',
    },
  };

  const current = content[page];
  return <InnerPage activePage={page} {...current} />;
}

export default function BootstrapShell({ page }: { page: PublicPage }) {
  const healthQuery = useHealthCheck();
  const bootstrapQuery = useGetBootstrap();
  const isLoading = healthQuery.isLoading || bootstrapQuery.isLoading;
  const healthFailed = Boolean(healthQuery.isError);
  const bootstrapFailed = Boolean(bootstrapQuery.isError);

  if (isLoading) {
    return <LoadingState activePage={page} />;
  }

  if (healthFailed || bootstrapFailed || !healthQuery.data || !bootstrapQuery.data) {
    return (
      <ErrorState
        activePage={page}
        onRetry={() => {
          void healthQuery.refetch();
          void bootstrapQuery.refetch();
        }}
        healthFailed={healthFailed}
        bootstrapFailed={bootstrapFailed}
      />
    );
  }

  const isHealthy = ['ok', 'healthy'].includes(healthQuery.data.status.toLowerCase());
  if (!isHealthy) {
    return (
      <ErrorState
        activePage={page}
        onRetry={() => void healthQuery.refetch()}
        healthFailed
        bootstrapFailed={false}
      />
    );
  }

  const bootstrap = bootstrapQuery.data;
  const siteName = valueOrFallback(bootstrap.siteName, 'دوري روشن');
  const phaseLabel = valueOrFallback(bootstrap.phaseLabel, 'البيانات قيد التجهيز');
  const status = 'متصل الآن';

  return (
    <PublicShell activePage={page}>
      <PageContent page={page} siteName={siteName} phaseLabel={phaseLabel} status={status} />
    </PublicShell>
  );
}