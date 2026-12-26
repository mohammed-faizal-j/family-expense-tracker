import type { ReactNode } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { BrandTile } from "@/components/brand/Logo";

export type AuthMode = "login" | "signup";

interface AuthShellProps {
  mode: AuthMode;
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

/** Rounded highlight for the key word in an auth heading, echoing the landing hero. */
export function TitleHighlight({ children }: { children: ReactNode }) {
  return (
    <span className="mt-1.5 inline-block rounded-[0.2em] bg-saffron px-2.5 pb-1 pt-0.5 text-[#0f1114] sm:px-3.5">
      {children}
    </span>
  );
}

const TRUST_CHIPS = ["Free to run locally", "No bank linking needed", "Everyone gets their own login"];

const COPY: Record<
  AuthMode,
  {
    steps: { title: string; body: string }[];
    ticket: string;
    previewTitle: string;
  }
> = {
  signup: {
    ticket: "Household ready in minutes",
    previewTitle: "What happens next",
    steps: [
      {
        title: "Create your login",
        body: "Name, email, password. Everyone in the family gets their own seat.",
      },
      {
        title: "Set up the household",
        body: "Start a new one as admin, or join with an 8-character invite code.",
      },
      {
        title: "Start logging rupees",
        body: "Add optional sample data and see the dashboard in action first.",
      },
    ],
  },
  login: {
    ticket: "Welcome back to the ledger",
    previewTitle: "Inside your household",
    steps: [
      {
        title: "Pick up the ledger",
        body: "Expenses, income, budgets and bills, exactly where your household left them.",
      },
      {
        title: "Everyone sees the same numbers",
        body: "Each member signs in for themselves; every entry shows who added it.",
      },
      {
        title: "Never miss a bill",
        body: "Mark a recurring bill paid and it lands in expenses automatically.",
      },
    ],
  },
};

/**
 * Sticky pill navigation shared by the auth pages and onboarding. Matches the
 * landing page header: brand tile + serif wordmark on the left, actions right.
 */
export function AuthNav({ children }: { children?: ReactNode }) {
  return (
    <header
      className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
      style={{ paddingTop: "calc(0.75rem + env(safe-area-inset-top))" }}
    >
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-2 rounded-full border border-ink/[0.07] bg-cream/85 pl-3 pr-1.5 shadow-[0_18px_44px_-28px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:h-16 sm:pl-4 sm:pr-2">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2"
          aria-label="Expense Tracker home"
        >
          <BrandTile className="size-9 sm:size-10" preload />
          <span className="truncate whitespace-nowrap font-display text-[17px] font-semibold tracking-[-0.02em] text-ink sm:text-[20px]">
            Expense Tracker
          </span>
        </Link>
        {children ? <div className="flex shrink-0 items-center gap-1 sm:gap-2">{children}</div> : null}
      </div>
    </header>
  );
}

function AuthPreview({ mode }: { mode: AuthMode }) {
  const copy = COPY[mode];

  return (
    <div className="relative mx-auto w-full max-w-[470px]">
      {/* the ledger sheet */}
      <div className="relative mx-auto w-full max-w-[420px] rotate-[1.2deg] lg:max-w-none">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-8 -z-10 rounded-[48px] bg-[radial-gradient(70%_70%_at_55%_35%,rgba(195, 199, 206,0.3),transparent_72%)] blur-2xl"
        />

        <div className="absolute -right-3 -top-6 z-20 hidden rotate-[4deg] items-center gap-2 rounded-2xl bg-[#131416] px-3.5 py-2.5 text-xs font-semibold text-ink shadow-[0_22px_45px_-18px_rgba(0,0,0,0.55)] sm:flex">
          <span className="grid size-7 place-items-center rounded-full bg-[#24262a] text-[#d2d5da]">
            <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
          </span>
          {copy.ticket}
        </div>
        <div className="absolute -bottom-14 -left-4 z-20 hidden w-[206px] rotate-[-4deg] rounded-2xl bg-saffron p-4 text-[#111317] shadow-[0_24px_45px_-18px_rgba(0,0,0,0.6)] sm:block">
          <div className="flex items-center justify-between gap-2 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.1em] text-[#1c1f23]">
            <span>Groceries budget</span>
            <span>72%</span>
          </div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#111317]/15">
            <div className="h-full w-[72%] rounded-full bg-[#111214]" />
          </div>
          <p className="mt-2 text-xs font-medium text-[#15171a]">₹6,480 of ₹9,000 used</p>
        </div>

        <div className="relative rounded-[28px] bg-[#131416] p-4 text-ink shadow-[0_44px_90px_-32px_rgba(0,0,0,0.72)] sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft/70">
                December 2026
              </p>
              <p className="mt-1 font-display text-[21px] font-semibold leading-tight tracking-tight text-ink sm:text-[23px]">
                Sharma family ledger
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#24262a] px-2.5 py-1 text-[11px] font-bold text-[#d2d5da]">
              <span className="size-1.5 rounded-full bg-[#d2d5da]" aria-hidden="true" />
              On track
            </span>
          </div>

          <dl className="mt-5 space-y-2.5 border-t border-dashed border-line pt-4 text-[13px]">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-soft">Income</dt>
              <dd className="font-semibold tabular-nums text-ink">₹87,000</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-soft">Spent</dt>
              <dd className="font-semibold tabular-nums text-ink">₹42,300</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-soft">Bills paid</dt>
              <dd className="font-semibold tabular-nums text-ink">4 of 5</dd>
            </div>
          </dl>

          <div className="mt-4 rounded-2xl bg-[#1b1d20] p-3.5 sm:p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft">
              Left this month
            </p>
            <div className="mt-1.5 flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
              <p className="font-display text-[34px] font-semibold leading-none tracking-tight tabular-nums text-ink sm:text-[38px]">
                ₹44,700
              </p>
              <span className="pb-1 text-xs font-bold text-[#d2d5da]">51% saved</span>
            </div>
            <div className="mt-3.5 flex h-2 overflow-hidden rounded-full bg-[#2a2a2e]">
              <div className="h-full w-[49%] bg-[#f0f2f5]" />
              <div className="h-full w-[51%] bg-saffron" />
            </div>
          </div>
        </div>
      </div>

      {/* what's waiting inside */}
      <ol className="mx-auto mt-12 max-w-[400px]">
        {copy.steps.map((step, index) => (
          <li key={step.title} className="grid grid-cols-[auto_1fr] gap-4">
            <div className="flex flex-col items-center">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/15 bg-[#131416] font-display text-[15px] font-semibold text-[#d2d5da] shadow-[0_8px_18px_-12px_rgba(0,0,0,0.55)]">
                {index + 1}
              </span>
              {index < copy.steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="mt-1.5 w-px flex-1 bg-[repeating-linear-gradient(to_bottom,rgba(241,_242,_243,_0.28)_0_4px,transparent_4px_9px)]"
                />
              ) : null}
            </div>
            <div className={index < copy.steps.length - 1 ? "pb-5" : ""}>
              <h2 className="font-display text-[19px] font-semibold leading-snug tracking-tight text-[#f2f3f4]">
                {step.title}
              </h2>
              <p className="mt-0.5 text-[13px] leading-6 text-[#c2c6cc]/75">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Landing-style frame for the sign-in and sign-up pages. */
export function AuthShell({ mode, eyebrow, title, subtitle, children, footer }: AuthShellProps) {
  const other =
    mode === "signup"
      ? { href: "/login", label: "Sign in" }
      : { href: "/signup", label: "Create account" };

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-paper">
      <AuthNav>
        <Link
          href="/"
          className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-ink-soft transition hover:text-ink sm:inline-flex"
        >
          Back home
        </Link>
        <Link
          href={other.href}
          className="inline-flex h-10 items-center justify-center rounded-full bg-forest px-4 text-sm font-semibold text-[#17130a] shadow-[0_10px_24px_-12px_rgba(210, 213, 218,0.8)] transition hover:bg-[#bcc0c7] active:scale-[0.98] sm:h-11 sm:px-5"
        >
          {mode === "login" ? (
            <>
              <span className="sm:hidden">Sign up</span>
              <span className="hidden sm:inline">Create account</span>
            </>
          ) : (
            other.label
          )}
        </Link>
      </AuthNav>

      <main className="mx-auto w-full max-w-[1240px] px-3 pb-8 pt-4 sm:px-6 sm:pb-12 sm:pt-6">
        <section className="relative overflow-hidden rounded-[32px] bg-[#060607] text-[#eff0f2] sm:rounded-[44px]">
          <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-28 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(195, 199, 206,0.34),transparent_66%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 -left-24 size-[420px] rounded-full bg-[#8b9099]/35 blur-3xl"
          />

          <div className="relative grid gap-12 px-4 pb-10 pt-9 sm:px-10 sm:pb-14 sm:pt-12 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-14 lg:py-16 xl:gap-14">
            <div className="mx-auto min-w-0 w-full max-w-[480px] lg:col-span-6 lg:mx-0 lg:max-w-none">
              <div className="animate-rise">
                <p className="inline-flex items-center gap-2.5 text-[13px] font-bold text-[#d2d5da]">
                  <span className="h-px w-6 bg-[#d2d5da]/45" aria-hidden="true" />
                  {eyebrow}
                </p>
                <h1 className="mt-4 font-display text-[36px] font-semibold leading-[1.03] tracking-[-0.03em] text-[#f2f3f4] sm:text-[50px] lg:text-[46px] xl:text-[54px]">
                  {title}
                </h1>
                <p className="mt-5 max-w-[30rem] text-[15.5px] leading-7 text-[#d3d6db]/85">
                  {subtitle}
                </p>
              </div>

              <div className="animate-rise mt-7 rounded-[26px] border border-white/10 bg-cream p-5 text-ink shadow-[0_34px_80px_-42px_rgba(0,0,0,0.95)] sm:rounded-[32px] sm:p-7">
                {children}
              </div>

              <div className="mt-5 text-center text-sm text-[#d3d6db]/80">{footer}</div>

              <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-[12.5px] font-medium text-[#d6d9de]/75 lg:hidden">
                {TRUST_CHIPS.map((chip) => (
                  <li key={chip} className="inline-flex items-center gap-1.5">
                    <span className="grid size-4 place-items-center rounded-full bg-white/10 text-[#dfe2e7]">
                      <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    {chip}
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden min-w-0 lg:col-span-6 lg:block">
              <AuthPreview mode={mode} />
            </div>
          </div>
        </section>
      </main>

      <p className="px-4 pb-8 text-center text-xs text-ink-soft/80">
        Expense Tracker · Family ledger · Amounts in INR (₹) · Dates in Asia/Kolkata
      </p>
    </div>
  );
}
