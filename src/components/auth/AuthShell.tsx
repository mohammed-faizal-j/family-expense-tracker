import type { ReactNode } from "react";
import Link from "next/link";
import { Check, ShieldCheck, Sparkles } from "lucide-react";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

const POINTS = [
  "One shared household, a separate login for everyone",
  "Monthly budgets per category with colour-coded warnings",
  "Recurring bills that become expenses when you mark them paid",
];

/** Split-screen frame for the sign-in and sign-up pages. */
export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      {/* ------------------------------------------------ showcase panel */}
      <aside className="relative hidden overflow-hidden bg-[#14382c] px-10 py-10 text-[#fbf6ea] lg:flex lg:w-[44%] lg:flex-col lg:justify-between xl:px-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 size-[360px] rounded-full bg-[#2f7d5e]/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-24 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(232,163,61,0.32),transparent_65%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]"
        />

        <Link href="/" className="relative inline-flex items-center gap-2.5" aria-label="Expense Tracker home">
          <span className="grid size-10 place-items-center rounded-2xl bg-saffron font-display text-[26px] font-bold leading-none text-[#1b2b24]">
            ₹
          </span>
          <span className="whitespace-nowrap font-display text-[24px] font-semibold tracking-[-0.02em] text-[#fbf6ea]">
            Expense Tracker
          </span>
        </Link>

        <div className="relative my-10 max-w-md">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f6d78c]">
            <Sparkles className="size-3" aria-hidden="true" />
            The family ledger
          </p>
          <h2 className="mt-5 font-display text-[40px] font-semibold leading-[1.06] tracking-[-0.02em] xl:text-[46px]">
            Money conversations, minus the guesswork.
          </h2>
          <ul className="mt-7 space-y-3.5">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-3 text-[15px] leading-6 text-[#d7e0d8]/85">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-saffron/20 text-saffron">
                  <Check className="size-3" aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <p className="flex items-center gap-2 text-xs font-semibold text-[#fbf6ea]">
            <ShieldCheck className="size-4 text-saffron" aria-hidden="true" />
            Private by default
          </p>
          <p className="mt-1.5 text-[13px] leading-5 text-[#d7e0d8]/70">
            Run it entirely on your own machine with a local database, or connect Supabase when
            the family is ready to sync from anywhere.
          </p>
        </div>
      </aside>

      {/* ------------------------------------------------------ form panel */}
      <main
        className="relative flex flex-1 flex-col px-4 py-6 sm:px-8 lg:justify-center lg:px-12 xl:px-20"
        style={{ paddingTop: "calc(1.5rem + env(safe-area-inset-top))" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(55%_45%_at_85%_0%,rgba(232,163,61,0.16),transparent_65%)]"
        />
        <div className="flex items-center justify-between lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2" aria-label="Expense Tracker home">
            <span className="grid size-9 place-items-center rounded-xl bg-[#14382c] font-display text-[22px] font-bold leading-none text-saffron">
              ₹
            </span>
            <span className="whitespace-nowrap font-display text-[20px] font-semibold tracking-tight text-ink">
              Expense Tracker
            </span>
          </Link>
          <Link href="/" className="text-sm font-semibold text-ink-soft transition hover:text-ink">
            ← Back home
          </Link>
        </div>

        <div className="mx-auto w-full max-w-[420px] flex-1 py-10 lg:flex-none lg:py-0">
          <div className="animate-rise">
            <h1 className="font-display text-[36px] font-semibold leading-[1.06] tracking-[-0.02em] text-ink sm:text-[42px]">
              {title}
            </h1>
            <p className="mt-2.5 text-[15px] leading-6 text-ink-soft">{subtitle}</p>
          </div>

          <div className="animate-rise mt-8 rounded-[28px] border border-line bg-cream p-5 shadow-[0_26px_60px_-42px_rgba(20,56,44,0.55)] sm:p-7">
            {children}
          </div>

          <div className="mt-6 text-center text-sm text-ink-soft">{footer}</div>
        </div>

        <p className="hidden text-center text-xs text-ink-soft/70 lg:block">
          Expense Tracker · Family ledger · Amounts in INR (₹)
        </p>
      </main>
    </div>
  );
}
