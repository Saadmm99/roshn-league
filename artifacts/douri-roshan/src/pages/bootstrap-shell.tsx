import { Activity, Check, CircleAlert, Database, HardDrive, LockKeyhole, RotateCw, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { useGetBootstrap, useHealthCheck } from '@workspace/api-client-react';

type ReadinessState = 'ready' | 'waiting' | 'error';

function valueOrDash(value: string | number | undefined) {
  return value === undefined || value === '' ? '—' : String(value);
}

function StatusMark({ state }: { state: ReadinessState }) {
  if (state === 'ready') {
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[hsl(var(--accent)/.18)] text-[hsl(var(--primary))]">
        <Check size={15} strokeWidth={2.6} aria-hidden="true" />
      </span>
    );
  }

  if (state === 'error') {
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[hsl(var(--destructive)/.12)] text-[hsl(var(--destructive))]">
        <CircleAlert size={15} strokeWidth={2} aria-hidden="true" />
      </span>
    );
  }

  return <span className="h-7 w-7 animate-pulse rounded-full bg-[hsl(var(--secondary))]" aria-hidden="true" />;
}

function LoadingShell() {
  return (
    <div dir="rtl" className="min-h-[100dvh] bg-background">
      <header className="mx-auto flex w-full max-w-[1240px] items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <div className="flex items-center gap-3">
          <div className="skeleton-sheen h-10 w-10 rounded-[13px]" />
          <div className="space-y-2">
            <div className="skeleton-sheen h-3.5 w-24 rounded-full" />
            <div className="skeleton-sheen h-2.5 w-16 rounded-full" />
          </div>
        </div>
        <div className="skeleton-sheen h-8 w-24 rounded-full" />
      </header>
      <main className="mx-auto max-w-[1240px] px-5 pb-10 sm:px-8 lg:px-10">
        <div className="skeleton-sheen mt-8 h-[490px] rounded-[28px] sm:h-[410px]" />
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="skeleton-sheen h-36 rounded-[22px]" />
          <div className="skeleton-sheen h-36 rounded-[22px]" />
          <div className="skeleton-sheen h-36 rounded-[22px] sm:col-span-2 lg:col-span-1" />
        </div>
      </main>
    </div>
  );
}

function ErrorShell({
  onRetry,
  healthFailed,
  bootstrapFailed,
}: {
  onRetry: () => void;
  healthFailed: boolean;
  bootstrapFailed: boolean;
}) {
  return (
    <div dir="rtl" className="min-h-[100dvh] bg-background">
      <header className="mx-auto flex w-full max-w-[1240px] items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <Brand />
        <span className="field-label rounded-full border border-border px-3 py-2">التهيئة الأولى</span>
      </header>
      <main className="mx-auto flex max-w-[1240px] flex-col px-5 pb-12 pt-12 sm:px-8 lg:px-10 lg:pt-20">
        <div className="max-w-[650px]">
          <p className="field-label mb-5 text-[hsl(var(--destructive))]">تعذّر إكمال القراءة</p>
          <h1 className="text-4xl font-semibold leading-[1.18] tracking-[-.04em] text-foreground sm:text-6xl">
            نحتاج لحظة أخرى
          </h1>
          <p className="mt-5 max-w-[520px] text-base leading-8 text-muted-foreground sm:text-lg">
            لم نتمكن من قراءة حالة المنصة الآن. بيانات البداية لم تُعرض حتى لا نعرض لك معلومات غير مؤكدة.
          </p>
        </div>
        <div className="mt-10 max-w-[700px] rounded-[24px] border border-[hsl(var(--destructive)/.2)] bg-[hsl(var(--card)/.72)] p-5 sm:p-7">
          <div className="flex items-start gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--destructive)/.1)] text-[hsl(var(--destructive))]">
              <CircleAlert size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-semibold text-foreground">حالة الاتصال غير مكتملة</h2>
              <p className="mt-1 text-sm leading-7 text-muted-foreground">
                {healthFailed && bootstrapFailed
                  ? 'تعذّر الوصول إلى خدمة الحالة وبيانات التهيئة.'
                  : healthFailed
                    ? 'تعذّر الوصول إلى خدمة الحالة.'
                    : 'تعذّر الوصول إلى بيانات التهيئة.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            data-testid="button-retry-bootstrap"
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <RotateCw size={16} aria-hidden="true" />
            المحاولة مرة أخرى
          </button>
        </div>
      </main>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3" data-testid="brand-douri-roshan">
      <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-[13px] bg-primary shadow-[0_8px_20px_hsl(var(--primary)/.15)]">
        <span className="absolute -right-1 top-1 h-7 w-3 rotate-[34deg] rounded-full border-2 border-[hsl(var(--accent))]" />
        <span className="absolute right-3 top-0 h-10 w-1 rotate-[34deg] bg-[hsl(var(--accent))]" />
        <span className="absolute right-[18px] top-0 h-10 w-1 rotate-[34deg] bg-[hsl(var(--accent)/.55)]" />
      </div>
      <div className="leading-none">
        <div className="text-[17px] font-bold tracking-[-.05em] text-foreground">دوري روشن</div>
        <div className="mt-1.5 font-mono text-[8px] font-semibold uppercase tracking-[.24em] text-muted-foreground">Saudi League</div>
      </div>
    </div>
  );
}

function ReadinessRow({
  icon,
  label,
  value,
  state,
  testId,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  state: ReadinessState;
  testId: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/70 py-4 last:border-0 last:pb-0 first:pt-0">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">{icon}</span>
        <span className="truncate text-sm font-medium text-foreground">{label}</span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span data-testid={testId} className="max-w-[120px] truncate text-xs text-muted-foreground">{value}</span>
        <StatusMark state={state} />
      </div>
    </div>
  );
}

export default function BootstrapShell() {
  const healthQuery = useHealthCheck();
  const bootstrapQuery = useGetBootstrap();
  const isLoading = healthQuery.isLoading || bootstrapQuery.isLoading;
  const healthFailed = Boolean(healthQuery.isError);
  const bootstrapFailed = Boolean(bootstrapQuery.isError);

  if (isLoading) {
    return <LoadingShell />;
  }

  if (healthFailed || bootstrapFailed) {
    return (
      <ErrorShell
        onRetry={() => {
          void healthQuery.refetch();
          void bootstrapQuery.refetch();
        }}
        healthFailed={healthFailed}
        bootstrapFailed={bootstrapFailed}
      />
    );
  }

  const health = healthQuery.data;
  const bootstrap = bootstrapQuery.data;

  if (!health || !bootstrap) {
    return (
      <ErrorShell
        onRetry={() => {
          void healthQuery.refetch();
          void bootstrapQuery.refetch();
        }}
        healthFailed={false}
        bootstrapFailed={false}
      />
    );
  }

  const isHealthy = health.status.toLowerCase() === 'ok' || health.status.toLowerCase() === 'healthy';
  const readinessState: ReadinessState = isHealthy ? 'ready' : 'error';

  return (
    <div dir="rtl" className="min-h-[100dvh] overflow-x-hidden bg-background">
      <header className="shell-rise mx-auto flex w-full max-w-[1240px] items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <Brand />
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-muted-foreground sm:inline">النسخة التأسيسية</span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-2 text-[11px] font-semibold text-foreground">
            <span className="signal-dot h-1.5 w-1.5 rounded-full bg-[hsl(var(--accent))]" />
            متصل الآن
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] px-5 pb-10 sm:px-8 sm:pb-14 lg:px-10">
        <section className="shell-rise shell-rise-delay-1 relative isolate mt-5 overflow-hidden rounded-[28px] bg-primary px-6 py-8 text-primary-foreground shadow-[0_24px_60px_hsl(var(--primary)/.13)] sm:mt-8 sm:px-10 sm:py-12 lg:min-h-[430px] lg:px-16 lg:py-14">
          <div className="pointer-events-none absolute -left-20 -top-24 -z-10 h-72 w-72 rounded-full border-[38px] border-[hsl(var(--accent)/.08)] sm:h-[430px] sm:w-[430px]" />
          <div className="pointer-events-none absolute bottom-[-110px] right-[-54px] -z-10 h-80 w-80 rounded-full border-[1px] border-[hsl(var(--accent)/.16)] sm:h-[500px] sm:w-[500px]" />
          <div className="pointer-events-none absolute bottom-0 left-[42%] -z-10 h-px w-[36%] bg-gradient-to-l from-[hsl(var(--accent)/.46)] to-transparent" />

          <div className="relative max-w-[730px]">
            <div className="mb-8 flex items-center gap-3 text-[hsl(var(--accent))]">
              <span className="font-mono text-[10px] font-semibold tracking-[.22em]">ROSHN LEAGUE / 01</span>
              <span className="h-px w-12 bg-[hsl(var(--accent)/.55)]" />
              <span className="text-[11px] text-primary-foreground/55">البداية</span>
            </div>
            <h1 className="max-w-[700px] text-[2.8rem] font-semibold leading-[1.13] tracking-[-.065em] sm:text-6xl lg:text-[72px]">
              بداية موثوقة
              <br />
              <span className="text-[hsl(var(--accent))]">لدوري روشن.</span>
            </h1>
            <p className="mt-6 max-w-[550px] text-[15px] leading-8 text-primary-foreground/65 sm:text-lg sm:leading-9">
              تم تجهيز الأساس. نتحقق من الحالة ونقرأ بيانات التهيئة بأمان قبل أن تبدأ تجربة الدوري.
            </p>
          </div>

          <div className="relative mt-10 flex flex-wrap items-end justify-between gap-8 border-t border-primary-foreground/10 pt-5 lg:absolute lg:bottom-10 lg:left-16 lg:right-16 lg:mt-0">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[hsl(var(--accent)/.14)] text-[hsl(var(--accent))]">
                <Activity size={17} aria-hidden="true" />
              </span>
              <div>
                <p className="field-label text-primary-foreground/40">حالة الخدمة</p>
                <p data-testid="status-health" className="mt-1 text-sm font-semibold text-primary-foreground">
                  {valueOrDash(health.status)}
                </p>
              </div>
            </div>
            <p className="font-mono text-[10px] tracking-[.14em] text-primary-foreground/35">BUILD / FOUNDATION</p>
          </div>
        </section>

        <section className="shell-rise shell-rise-delay-2 mt-5 grid gap-5 lg:grid-cols-[1.05fr_.95fr]">
          <div className="rounded-[24px] border border-border bg-card p-6 shadow-[var(--shadow-xs)] sm:p-8">
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="field-label">تعريف المنصة</p>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-.045em] text-foreground sm:text-3xl">
                  جاهزة للانطلاق
                </h2>
              </div>
              <StatusMark state={readinessState} />
            </div>
            <p className="mt-5 max-w-[560px] text-sm leading-8 text-muted-foreground">
              هذه هي الطبقة الأولى من دوري روشن. معلومات واضحة، اتصال معروف، وأساس يمكن البناء عليه بثقة.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-border pt-5 sm:grid-cols-3">
              <div>
                <p className="field-label">المرحلة</p>
                <p data-testid="text-current-phase" className="mt-2 text-lg font-semibold text-foreground">
                  {valueOrDash(bootstrap.currentPhase)}
                </p>
              </div>
              <div>
                <p className="field-label">اللغة</p>
                <p data-testid="text-locale" className="mt-2 text-lg font-semibold text-foreground">
                  {valueOrDash(bootstrap.locale)}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="field-label">الاتجاه</p>
                <p data-testid="text-direction" className="mt-2 text-lg font-semibold text-foreground">
                  {valueOrDash(bootstrap.direction)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] border border-border bg-card p-6 shadow-[var(--shadow-xs)] sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="field-label">بيانات آمنة</p>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-.045em] text-foreground">نبض المنصة</h2>
              </div>
              <ShieldCheck className="text-[hsl(var(--accent-foreground))]" size={26} aria-hidden="true" />
            </div>
            <div>
              <ReadinessRow
                icon={<Database size={16} aria-hidden="true" />}
                label="قاعدة البيانات"
                value={valueOrDash(bootstrap.database)}
                state={readinessState}
                testId="text-database-status"
              />
              <ReadinessRow
                icon={<LockKeyhole size={16} aria-hidden="true" />}
                label="المصادقة"
                value={valueOrDash(bootstrap.authentication)}
                state={readinessState}
                testId="text-authentication-status"
              />
              <ReadinessRow
                icon={<HardDrive size={16} aria-hidden="true" />}
                label="التخزين"
                value={valueOrDash(bootstrap.storage)}
                state={readinessState}
                testId="text-storage-status"
              />
            </div>
          </div>
        </section>

        <section className="shell-rise shell-rise-delay-3 mt-5 flex flex-col gap-5 rounded-[24px] border border-border/80 bg-[hsl(var(--secondary)/.45)] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="field-label">بيانات التهيئة</p>
            <p data-testid="text-phase-label" className="mt-2 text-sm font-semibold text-foreground">{valueOrDash(bootstrap.phaseLabel)}</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span data-testid="text-site-name">{valueOrDash(bootstrap.siteName)}</span>
            <span className="text-border">/</span>
            <span data-testid="text-site-name-latin" className="font-mono">{valueOrDash(bootstrap.siteNameLatin)}</span>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1240px] items-center justify-between border-t border-border/70 px-5 py-6 text-[11px] text-muted-foreground sm:px-8 lg:px-10">
        <span>دوري روشن</span>
        <span className="font-mono tracking-[.12em]">PHASE 01 · INITIALIZED</span>
      </footer>
    </div>
  );
}