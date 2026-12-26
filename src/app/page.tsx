import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  ChartPie,
  Check,
  HandCoins,
  IndianRupee,
  PiggyBank,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { DonutChart } from "@/components/charts/DonutChart";
import { buttonClass } from "@/components/ui/button-styles";

export const metadata: Metadata = {
  title: "Expense Tracker — Family expense tracker",
  description:
    "A warm, simple ledger for the whole family: track expenses and income in rupees, set monthly budgets, and never miss a recurring bill.",
};

const FEATURES: Array<{ icon: LucideIcon; title: string; body: string; tint: string }> = [
  {
    icon: Users,
    title: "Family logins, clear roles",
    body: "Everyone signs in for themselves, so each expense shows who paid. Admins can rename the household, change roles and invite or remove members.",
    tint: "bg-forest/[0.08] text-forest",
  },
  {
    icon: PiggyBank,
    title: "Budgets that keep up",
    body: "Set a monthly limit for each category. Colour-coded progress bars nudge you at 85% and flag overspending before the month ends.",
    tint: "bg-[#fbf1df] text-[#a56b17]",
  },
  {
    icon: CalendarClock,
    title: "Recurring bills, never late",
    body: "Rent, Wi-Fi, electricity, mobile recharge. See what’s due and mark it paid in a tap — it’s recorded as an expense automatically.",
    tint: "bg-sky-50 text-sky-600",
  },
  {
    icon: HandCoins,
    title: "Income from every source",
    body: "Salaries, tuition, rent or freelance work. Track money coming in alongside money going out, per member and per month.",
    tint: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: ChartPie,
    title: "Reports worth reading",
    body: "Six-month cashflow, a category donut, member-by-member spending and the month’s biggest expenses — all on one calm page.",
    tint: "bg-violet-50 text-violet-600",
  },
  {
    icon: IndianRupee,
    title: "Rupees, done properly",
    body: "Indian digit grouping (₹1,23,456), paise-accurate totals, and “today” always follows Asia/Kolkata for months and bill due dates.",
    tint: "bg-rose-50 text-rose-600",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Create your household",
    body: "Sign up in seconds and name your home. You become the first admin and get 11 ready-made categories to start with.",
  },
  {
    n: "02",
    title: "Invite the family",
    body: "Share your invite code. Each member creates their own account and joins the same household with one code.",
  },
  {
    n: "03",
    title: "Log, budget, relax",
    body: "Add expenses and income, set budgets, add recurring bills. The dashboard and reports update as you go.",
  },
];

const DONUT_SLICES = [
  { label: "Groceries", value: 34, color: "#16a34a" },
  { label: "Rent", value: 28, color: "#6366f1" },
  { label: "Dining Out", value: 15, color: "#f97316" },
  { label: "Transport", value: 13, color: "#0ea5e9" },
  { label: "Everything else", value: 10, color: "#b7ae9d" },
];

function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Expense Tracker home">
      <span className="grid size-10 place-items-center rounded-2xl bg-[#14382c] font-display text-[25px] font-bold leading-none text-saffron shadow-[0_8px_20px_-8px_rgba(20,56,44,0.55)]">
        ₹
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`whitespace-nowrap font-display text-[19px] font-semibold tracking-[-0.02em] sm:text-[22px] ${
            light ? "text-[#fbf6ea]" : "text-ink"
          }`}
        >
          Expense Tracker
        </span>
        <span
          className={`mt-1 text-[10px] font-bold uppercase tracking-[0.24em] ${
            light ? "text-[#c8d3c9]/60" : "text-ink-soft/70"
          }`}
        >
          Family ledger
        </span>
      </span>
    </Link>
  );
}

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      {/* ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px] bg-[radial-gradient(60%_60%_at_78%_10%,rgba(232,163,61,0.2),transparent_65%),radial-gradient(50%_50%_at_10%_0%,rgba(15,107,79,0.13),transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className="bg-grid-soft pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />

      {/* ------------------------------------------------------------ nav */}
      <header
        className="sticky top-0 z-50 border-b border-line/60 bg-paper/80 backdrop-blur-md"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <BrandMark />
          <nav className="hidden items-center gap-7 text-sm font-semibold text-ink-soft md:flex" aria-label="Landing">
            <a href="#features" className="transition hover:text-ink">
              Features
            </a>
            <a href="#how" className="transition hover:text-ink">
              How it works
            </a>
            <a href="#start" className="transition hover:text-ink">
              Get started
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex">
              <Link href="/login" className={buttonClass("ghost", "sm", "px-3.5")}>
                Sign in
              </Link>
            </span>
            <Link href="/signup" className={buttonClass("primary", "sm", "px-4")}>
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* ----------------------------------------------------------- hero */}
      <section className="mx-auto grid w-full max-w-6xl items-center gap-14 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:pb-24 lg:pt-20">
        <div className="animate-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white/70 px-3.5 py-1.5 text-xs font-bold text-forest shadow-[0_1px_2px_rgba(28,42,36,0.04)]">
            <Sparkles className="size-3.5 text-saffron" aria-hidden="true" />
            Built for Indian households
          </p>
          <h1 className="mt-5 font-display text-[44px] font-semibold leading-[1.03] tracking-[-0.025em] text-ink sm:text-[58px] lg:text-[64px]">
            Every family rupee,
            <br />
            finally in{" "}
            <span className="relative inline-block whitespace-nowrap text-forest">
              one place.
              <svg
                aria-hidden="true"
                viewBox="0 0 220 14"
                preserveAspectRatio="none"
                className="absolute -bottom-1.5 left-0 h-3 w-full text-saffron"
              >
                <path
                  d="M3 10 C 50 2, 150 2, 217 8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-[16px] leading-7 text-ink-soft sm:text-[17px]">
            Expense Tracker is a warm, simple ledger for the whole family. Log who spent what, track income,
            set monthly budgets, and never miss a recurring bill — all in rupees, all in one calm
            dashboard.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/signup" className={buttonClass("primary", "lg", "px-6")}>
              Start your household
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link href="/login" className={buttonClass("outline", "lg", "bg-white/80 px-6")}>
              I already have an account
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-[13px] font-semibold text-ink-soft">
            {["Free to run locally", "No bank linking needed", "Family accounts & roles"].map(
              (item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <span className="grid size-5 place-items-center rounded-full bg-forest/10 text-forest">
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ),
            )}
          </ul>
        </div>

        {/* mock dashboard visual */}
        <div className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute -inset-6 -z-10 rounded-[44px] bg-[radial-gradient(70%_70%_at_60%_30%,rgba(232,163,61,0.28),transparent_70%)] blur-xl"
          />
          <div className="animate-rise relative rounded-[30px] border border-line bg-cream p-4 shadow-[0_40px_80px_-40px_rgba(20,56,44,0.55)] sm:p-5 lg:rotate-[-1.2deg]">
            <div className="flex items-center justify-between gap-3 px-1 pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-soft/70">
                  December 2026 · Sharma family
                </p>
                <p className="mt-0.5 font-display text-[22px] font-semibold leading-tight text-ink">
                  This month at a glance
                </p>
              </div>
              <span className="hidden items-center gap-1.5 rounded-full bg-[#e7f5ee] px-3 py-1.5 text-[11px] font-bold text-[#146c43] sm:inline-flex">
                <span className="size-1.5 rounded-full bg-[#146c43]" aria-hidden="true" />
                On track
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-[#14382c] p-3.5 text-[#fbf6ea] sm:p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#c8d3c9]/65">
                  Income
                </p>
                <p className="mt-1.5 font-display text-[21px] font-semibold leading-none tabular-nums sm:text-[24px]">
                  ₹87,000
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-white p-3.5 sm:p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                  Spent
                </p>
                <p className="mt-1.5 font-display text-[21px] font-semibold leading-none tabular-nums text-ink sm:text-[24px]">
                  ₹42,300
                </p>
              </div>
              <div className="rounded-2xl bg-[#fbf1df] p-3.5 sm:p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#98620f]">
                  Saved
                </p>
                <p className="mt-1.5 font-display text-[21px] font-semibold leading-none tabular-nums text-ink sm:text-[24px]">
                  ₹44,700
                </p>
              </div>
            </div>

            <div className="mt-3.5 grid gap-3.5 sm:grid-cols-[1.05fr_1fr]">
              <div className="rounded-2xl border border-line bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-semibold text-ink">Spending by category</p>
                  <span className="text-[11px] font-semibold text-ink-soft">Donut</span>
                </div>
                <DonutChart
                  slices={DONUT_SLICES}
                  centerLabel="Spent"
                  centerValue="₹42.3k"
                  size={160}
                />
              </div>
              <div className="flex flex-col justify-between gap-3">
                <div className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-semibold text-ink">🛒 Groceries budget</span>
                    <span className="font-bold tabular-nums text-forest">72%</span>
                  </div>
                  <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-paper-deep">
                    <div className="h-full w-[72%] rounded-full bg-forest" />
                  </div>
                  <p className="mt-2 text-[11px] text-ink-soft">₹6,480 of ₹9,000 used</p>
                </div>
                <div className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="grid size-8 place-items-center rounded-xl bg-rose-50 text-sm">
                        🏠
                      </span>
                      <div>
                        <p className="text-[13px] font-semibold leading-tight text-ink">
                          House rent
                        </p>
                        <p className="text-[11px] text-ink-soft">Paid this month</p>
                      </div>
                    </div>
                    <span className="text-[13px] font-bold tabular-nums text-ink">₹18,000</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="grid size-8 place-items-center rounded-xl bg-[#fbf1df] text-sm">
                        💡
                      </span>
                      <div>
                        <p className="text-[13px] font-semibold leading-tight text-ink">
                          Electricity bill
                        </p>
                        <p className="text-[11px] text-[#98620f]">Due in 3 days</p>
                      </div>
                    </div>
                    <span className="text-[13px] font-bold tabular-nums text-ink">₹1,850</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* floating chips */}
          <div className="animate-rise absolute -left-3 -top-5 hidden items-center gap-2 rounded-2xl border border-line bg-white px-3.5 py-2.5 text-xs font-semibold text-ink shadow-[0_18px_36px_-18px_rgba(20,56,44,0.45)] sm:flex lg:-left-6">
            <span className="grid size-7 place-items-center rounded-full bg-[#e7f5ee] text-[#146c43]">
              <Check className="size-3.5" aria-hidden="true" />
            </span>
            Rent marked paid
          </div>
          <div className="animate-rise absolute -bottom-5 -right-2 hidden items-center gap-2 rounded-2xl border border-line bg-white px-3.5 py-2.5 text-xs font-semibold text-ink shadow-[0_18px_36px_-18px_rgba(20,56,44,0.45)] sm:flex lg:-right-4">
            <span className="grid size-7 place-items-center rounded-full bg-[#fbf1df] text-[#98620f]">
              <Wallet className="size-3.5" aria-hidden="true" />
            </span>
            Saved 51% of income
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- trust strip */}
      <section className="border-y border-line/70 bg-cream/60">
        <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-6 text-sm sm:grid-cols-3 sm:px-6">
          {[
            {
              icon: ShieldCheck,
              title: "Private by default",
              body: "Start on your own machine — no accounts to link, no bank feeds.",
            },
            {
              icon: Users,
              title: "One household, many logins",
              body: "Every entry is tagged with who paid, so nobody has to guess.",
            },
            {
              icon: CalendarClock,
              title: "Bills that chase themselves",
              body: "Overdue, due soon, upcoming and paid states, sorted for you.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-forest shadow-[0_1px_2px_rgba(28,42,36,0.05)]">
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-ink">{item.title}</p>
                  <p className="mt-0.5 text-[13px] leading-5 text-ink-soft">{item.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* --------------------------------------------------------- features */}
      <section id="features" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-forest/75">
            Everything a household needs
          </p>
          <h2 className="mt-3 font-display text-[34px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[44px]">
            Less spreadsheet, more clarity.
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-ink-soft sm:text-base">
            Expense Tracker keeps the essentials sharp and skips the clutter. Six things it does really
            well — so the whole family actually uses it.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="group rounded-[26px] border border-line bg-cream p-6 shadow-[0_1px_2px_rgba(28,42,36,0.03)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-30px_rgba(20,56,44,0.45)]"
              >
                <span
                  className={`grid size-11 place-items-center rounded-2xl transition group-hover:scale-105 ${feature.tint}`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-[22px] font-semibold leading-snug tracking-tight text-ink">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">{feature.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------ how it works */}
      <section id="how" className="scroll-mt-24 border-y border-line/70 bg-cream/50">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-forest/75">
                Up and running in minutes
              </p>
              <h2 className="mt-3 font-display text-[34px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[44px]">
                Three steps to a calmer month-end.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-ink-soft">
              No setup checklists. Sign up, share a code with your family, and start logging the
              chai you bought this morning.
            </p>
          </div>

          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => (
              <li
                key={step.n}
                className="relative overflow-hidden rounded-[26px] border border-line bg-white p-6"
              >
                <span
                  className="pointer-events-none absolute -right-1 -top-3 font-display text-[92px] font-semibold leading-none text-forest/[0.07]"
                  aria-hidden="true"
                >
                  {step.n}
                </span>
                <span className="inline-grid h-7 place-items-center rounded-full bg-[#14382c] px-3 text-[11px] font-bold tracking-[0.14em] text-saffron">
                  STEP {step.n}
                </span>
                <h3 className="mt-4 font-display text-[23px] font-semibold leading-snug tracking-tight text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* --------------------------------------------------------- final CTA */}
      <section id="start" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
        <div className="relative overflow-hidden rounded-[36px] bg-[#14382c] px-6 py-12 text-[#fbf6ea] sm:px-12 lg:px-16 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-28 size-[380px] rounded-full bg-[radial-gradient(circle,rgba(232,163,61,0.42),transparent_65%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 left-1/3 size-[320px] rounded-full bg-[#2f7d5e]/35 blur-3xl"
          />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f6d78c]">
                <Sparkles className="size-3" aria-hidden="true" />
                Start today
              </p>
              <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.06] tracking-[-0.02em] sm:text-[44px]">
                Your family’s money story starts with one entry.
              </h2>
              <p className="mt-4 max-w-lg text-[15px] leading-7 text-[#d7e0d8]/75">
                Create a household, invite your family and load optional sample data if you want
                to see the dashboard in action first.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
              <Link href="/signup" className={buttonClass("saffron", "lg", "px-6")}>
                Create your account
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/login" className={buttonClass("sidebar", "lg", "px-6")}>
                Sign in instead
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- footer */}
      <footer className="border-t border-line/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <BrandMark />
          <p className="text-xs leading-5 text-ink-soft">
            A warm family ledger — rupees in, clarity out. Runs locally with SQLite, or in the cloud
            with Supabase.
          </p>
        </div>
      </footer>
    </div>
  );
}
