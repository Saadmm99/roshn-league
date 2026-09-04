import { ArrowRight, CircleAlert } from 'lucide-react';
import { Link } from 'wouter';

export default function NotFound() {
  return (
    <div dir="rtl" className="flex min-h-[100dvh] items-center justify-center bg-background px-5">
      <main className="w-full max-w-xl rounded-[28px] border border-border bg-card p-7 shadow-[var(--shadow-md)] sm:p-10">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[hsl(var(--destructive)/.1)] text-[hsl(var(--destructive))]">
          <CircleAlert size={21} aria-hidden="true" />
        </div>
        <p className="field-label mt-8 text-[hsl(var(--destructive))]">مسار غير معروف</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-.05em] text-foreground sm:text-5xl">هذه الصفحة غير موجودة</h1>
        <p className="mt-5 max-w-md text-sm leading-8 text-muted-foreground">
          يبدو أن هذا الرابط خارج نطاق المرحلة التأسيسية الحالية.
        </p>
        <Link
          href="/"
          data-testid="link-return-home"
          className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ArrowRight size={16} aria-hidden="true" />
          العودة إلى البداية
        </Link>
      </main>
    </div>
  );
}
