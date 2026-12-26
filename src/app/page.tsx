import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  ChartPie,
  Check,
  Crown,
  HandCoins,
  IndianRupee,
  PiggyBank,
  Users,
} from "lucide-react";
import { BrandLockup, BrandTile } from "@/components/brand/Logo";
import { buttonClass } from "@/components/ui/button-styles";

export const metadata: Metadata = {
  title: "Expense Tracker — The family ledger for Indian households",
  description:
    "A warm, simple ledger for the whole family: track expenses and income in rupees, set monthly budgets, and never miss a recurring bill.",
};

const TICKER_ITEMS = [
  "Groceries ₹2,480 tagged to Ananya",
  "House rent marked paid",
  "Electricity bill due in 3 days",
  "51% of income saved this month",
  "Dinner out ₹1,800 from Dining Out",
  "Budgets checked before payday",
  "Works offline as an installed app",
];

const STEPS = [
  {
    title: "Create your household",
    body: "Sign up in seconds, name your home, and become the first admin. Eleven ready-made categories — from Groceries to Rent — are waiting inside.",
  },
  {
    title: "Invite the family",
    body: "Share your invite code. Everyone creates their own login and joins the same household with that one code, instead of keeping separate spreadsheets.",
  },
  {
    title: "Log, budget, relax",
    body: "Add expenses and income, set monthly budgets, add recurring bills. The dashboard and reports update as you go, and the app installs on your phone’s home screen.",
  },
];

const MONTH_BARS = [
  { label: "Jul", height: 44, strong: false },
  { label: "Aug", height: 58, strong: false },
  { label: "Sep", height: 50, strong: false },
  { label: "Oct", height: 68, strong: false },
  { label: "Nov", height: 100, strong: false, accent: true },
  { label: "Dec", height: 82, strong: true },
];

function NavBrand() {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2" aria-label="Expense Tracker home">
      <BrandTile className="size-9 sm:size-10" preload />
      <span className="truncate whitespace-nowrap font-display text-[17px] font-semibold tracking-[-0.02em] text-ink sm:text-[20px]">
        Expense Tracker
      </span>
    </Link>
  );
}

function PreviewLedger() {
  return (
    <div className="relative mx-auto w-full max-w-[420px] sm:max-w-[460px] lg:max-w-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 -z-10 rounded-[48px] bg-[radial-gradient(70%_70%_at_55%_35%,rgba(195, 199, 206,0.32),transparent_72%)] blur-2xl"
      />

      {/* floating receipts / status tickets (tablet and up) */}
      <div className="absolute -right-3 -top-5 z-20 hidden rotate-[4deg] items-center gap-2 rounded-2xl bg-[#131416] px-3.5 py-2.5 text-xs font-semibold text-ink shadow-[0_22px_45px_-18px_rgba(0,0,0,0.55)] sm:flex lg:-right-5">
        <span className="grid size-7 place-items-center rounded-full bg-[#24262a] text-[#d2d5da]">
          <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
        </span>
        House rent marked paid
      </div>
      <div className="absolute -bottom-6 -left-4 z-20 hidden w-[196px] rotate-[-4deg] rounded-2xl bg-saffron p-4 text-[#111317] shadow-[0_24px_45px_-18px_rgba(0,0,0,0.6)] sm:block lg:-left-8">
        <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#1c1f23]">
          <span>Groceries budget</span>
          <span>72%</span>
        </div>
        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#111317]/15">
          <div className="h-full w-[72%] rounded-full bg-[#111214]" />
        </div>
        <p className="mt-2 text-xs font-medium text-[#15171a]">₹6,480 of ₹9,000 used</p>
      </div>

      {/* the ledger sheet */}
      <div className="relative rounded-[28px] bg-[#131416] p-4 text-ink shadow-[0_44px_90px_-32px_rgba(0,0,0,0.72)] sm:p-5 lg:rotate-[1.2deg]">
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
          <div className="mt-2 flex items-center justify-between text-[10.5px] font-semibold text-ink-soft">
            <span>Spent</span>
            <span>Saved</span>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] font-bold text-ink">Latest entries</p>
            <span className="text-[11px] font-semibold text-ink-soft">This week</span>
          </div>
          <ul className="mt-2 space-y-1">
            <li className="flex items-center gap-2.5 rounded-xl px-1 py-1.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#202226] text-[15px]" aria-hidden="true">
                🛒
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-ink">Weekly groceries</span>
                <span className="block truncate text-[11px] text-ink-soft">Ananya · Groceries</span>
              </span>
              <span className="shrink-0 text-[13px] font-bold tabular-nums text-ink">₹2,480</span>
            </li>
            <li className="flex items-center gap-2.5 rounded-xl px-1 py-1.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#1c2430] text-[15px]" aria-hidden="true">
                ⛽
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-ink">Petrol</span>
                <span className="block truncate text-[11px] text-ink-soft">Rahul · Transport</span>
              </span>
              <span className="shrink-0 text-[13px] font-bold tabular-nums text-ink">₹1,500</span>
            </li>
            <li className="flex items-center gap-2.5 rounded-xl px-1 py-1.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#24262a] text-[15px]" aria-hidden="true">
                💡
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-ink">Electricity bill</span>
                <span className="block truncate text-[11px] text-ink-soft">Paid from Utilities</span>
              </span>
              <span className="shrink-0 text-[13px] font-bold tabular-nums text-ink">₹1,850</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function Ticker() {
  return (
    <section
      aria-label="A peek at everyday entries"
      className="marquee relative mt-7 overflow-hidden border-y border-[#111214]/10 bg-saffron py-3 text-[#111317] sm:mt-10"
    >
      <div className="animate-marquee flex w-max items-center">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            className="flex shrink-0 items-center"
            aria-hidden={copy === 1 ? true : undefined}
          >
            {TICKER_ITEMS.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 whitespace-nowrap px-5 text-[13px] font-semibold sm:text-sm"
              >
                <span className="size-1.5 rounded-full bg-[#111214]" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="relative overflow-x-clip bg-paper">
      {/* ------------------------------------------------------------- nav */}
      <header
        className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
        style={{ paddingTop: "calc(0.75rem + env(safe-area-inset-top))" }}
      >
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-2 rounded-full border border-ink/[0.07] bg-cream/85 pl-3 pr-1.5 shadow-[0_18px_44px_-28px_rgba(17, 18, 20,0.55)] backdrop-blur-xl sm:h-16 sm:gap-3 sm:pl-4 sm:pr-2">
          <NavBrand />
          <nav
            className="hidden items-center gap-0.5 rounded-full bg-paper/80 p-1 text-sm font-semibold text-ink-soft md:flex"
            aria-label="Landing"
          >
            <a href="#features" className="rounded-full px-3.5 py-1.5 transition hover:bg-cream hover:text-ink">
              Features
            </a>
            <a href="#how" className="rounded-full px-3.5 py-1.5 transition hover:bg-cream hover:text-ink">
              How it works
            </a>
            <a href="#start" className="rounded-full px-3.5 py-1.5 transition hover:bg-cream hover:text-ink">
              Get started
            </a>
          </nav>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link
              href="/login"
              className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-ink-soft transition hover:text-ink min-[460px]:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-10 items-center justify-center rounded-full bg-forest px-4 text-sm font-semibold text-[#17130a] shadow-[0_10px_24px_-12px_rgba(210, 213, 218,0.8)] transition hover:bg-[#bcc0c7] active:scale-[0.98] sm:h-11 sm:px-5"
            >
              <span className="sm:hidden">Sign up</span>
              <span className="hidden sm:inline">Create account</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ----------------------------------------------------------- hero */}
      <section className="mx-auto w-full max-w-[1240px] px-3 pt-4 sm:px-6 sm:pt-6">
        <div className="relative overflow-hidden rounded-[32px] bg-[#060607] text-[#eff0f2] sm:rounded-[44px]">
          <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-28 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(195, 199, 206,0.34),transparent_66%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 -left-24 size-[420px] rounded-full bg-[#8b9099]/35 blur-3xl"
          />

          <div className="relative grid gap-12 px-5 pb-14 pt-11 sm:px-10 sm:pb-16 sm:pt-14 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-14 lg:pb-20 lg:pt-16 xl:gap-10">
            <div className="min-w-0 lg:col-span-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] py-1.5 pl-2 pr-3.5 text-[12.5px] font-medium text-[#e3e5e8]">
                <span
                  className="grid size-6 place-items-center rounded-full bg-saffron text-[13px] font-bold text-[#14161a]"
                  aria-hidden="true"
                >
                  ₹
                </span>
                Made in India, for Indian households
              </p>

              <h1 className="mt-6 font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.03em] text-[#f2f3f4] min-[380px]:text-[44px] sm:text-[60px] lg:text-[56px] xl:text-[66px]">
                <span className="block">Every rupee</span>
                <span className="block">in the house,</span>
                <span className="mt-1.5 inline-block rounded-[0.2em] bg-saffron px-3 pb-1.5 pt-0.5 text-[#0f1114] sm:mt-2 sm:px-4">
                  one page.
                </span>
              </h1>

              <p className="mt-7 max-w-[34rem] text-[15.5px] leading-7 text-[#d3d6db]/85 sm:text-[17px] sm:leading-8">
                Expense Tracker is the shared ledger for everything between payday and month-end.
                Log who spent what, plan monthly budgets, track income from every source, and let
                recurring bills remind you before they are due.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/signup" className={buttonClass("saffron", "lg", "group px-6")}>
                  Create your account
                  <ArrowRight
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] px-6 text-[15px] font-semibold text-[#f1f2f3] transition hover:bg-white/[0.1] active:scale-[0.98]"
                >
                  I already have an account
                </Link>
              </div>

              <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5 text-[13px] font-medium text-[#d6d9de]/80">
                {["Free to run locally", "No bank linking needed", "Everyone gets their own login"].map(
                  (item) => (
                    <li key={item} className="inline-flex items-center gap-2">
                      <span className="grid size-5 place-items-center rounded-full bg-white/10 text-[#dfe2e7]">
                        <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      {item}
                    </li>
                  ),
                )}
              </ul>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <PreviewLedger />
            </div>
          </div>
        </div>
      </section>

      <Ticker />

      {/* ------------------------------------------------------- features bento */}
      <section
        id="features"
        className="mx-auto w-full max-w-[1240px] scroll-mt-28 px-4 py-16 sm:px-6 sm:py-20 lg:py-24"
      >
        <div className="grid gap-5 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="inline-flex items-center gap-2.5 text-[13px] font-bold text-[#d2d5da]">
              <span className="h-px w-6 bg-[#d2d5da]/45" aria-hidden="true" />
              What’s inside
            </p>
            <h2 className="mt-3 font-display text-[34px] font-semibold leading-[1.04] tracking-[-0.025em] text-ink sm:text-[46px]">
              Built for the way a family actually spends.
            </h2>
          </div>
          <p className="text-[15px] leading-7 text-ink-soft md:col-span-5 md:pb-1.5">
            Six things, done properly: who paid, what it was for, what is left for the month, and
            which bill is next. Nothing else competing for attention.
          </p>
        </div>

        <div className="mt-9 grid gap-3.5 sm:gap-4 lg:grid-cols-12">
          {/* family logins + roles */}
          <article className="relative overflow-hidden rounded-[32px] bg-[#111214] p-6 text-[#eff0f2] sm:p-8 lg:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-[#8b9099]/35 blur-3xl"
            />
            <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0 max-w-md">
                <span className="inline-grid size-11 place-items-center rounded-2xl bg-white/10 text-[#e6e8ec]">
                  <Users className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-[28px] font-semibold leading-[1.1] tracking-tight sm:text-[32px]">
                  Everyone gets their own seat at the table.
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#d3d6db]/80">
                  Each family member signs in for themselves, so every expense shows who paid.
                  Admins can invite with a code, switch roles, and remove members who have moved
                  out — all from one place.
                </p>
              </div>

              <div className="w-full shrink-0 rounded-[24px] border border-white/10 bg-white/[0.05] p-3 md:w-[236px]">
                <ul className="space-y-1.5">
                  <li className="flex items-center gap-2.5 rounded-xl bg-white/[0.06] px-2.5 py-2">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e6e8ec] text-[11px] font-bold text-[#14161a]">
                      MK
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[#f2f3f4]">
                      Mohammed K.
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-saffron/20 px-2 py-0.5 text-[10px] font-bold text-[#e6e8ec]">
                      <Crown className="size-2.5" aria-hidden="true" />
                      Admin
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5 rounded-xl px-2.5 py-2">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#33363b] text-[11px] font-bold text-[#e5e7eb]">
                      AJ
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[#e2e4e8]">
                      Ayesha J.
                    </span>
                    <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-[#d3d6db]/80">
                      Member
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5 rounded-xl px-2.5 py-2">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#f4c7b8] text-[11px] font-bold text-[#4a1f12]">
                      RI
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[#e2e4e8]">
                      Rahul I.
                    </span>
                    <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-[#d3d6db]/80">
                      Member
                    </span>
                  </li>
                </ul>
                <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/15 px-3 py-2.5 text-xs font-semibold text-[#d3d6db]/75">
                  + Invite with a code
                </div>
              </div>
            </div>
          </article>

          {/* income */}
          <article className="relative flex h-full flex-col overflow-hidden rounded-[32px] bg-saffron p-6 text-[#111317] sm:p-8 lg:col-span-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -right-16 size-56 rounded-full bg-white/25 blur-2xl"
            />
            <div className="relative">
              <span className="inline-grid size-11 place-items-center rounded-2xl bg-[#111317]/10">
                <HandCoins className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-[28px] font-semibold leading-[1.1] tracking-tight sm:text-[30px]">
                Money in, from every source.
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#15171a]/85">
                Salary, tuition, rent or freelance work — recorded beside what goes out, per member
                and per month.
              </p>
            </div>
            <ul className="relative mt-6 space-y-2">
              {[
                ["Monthly salary", "₹75,000"],
                ["Tuition classes", "₹12,000"],
                ["Freelance project", "₹6,500"],
              ].map(([label, amount]) => (
                <li
                  key={label}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[#f0f2f5]/85 px-4 py-2.5"
                >
                  <span className="truncate text-[13px] font-semibold">{label}</span>
                  <span className="shrink-0 font-display text-[17px] font-semibold tabular-nums">
                    +{amount}
                  </span>
                </li>
              ))}
            </ul>
          </article>

          {/* budgets */}
          <article className="flex h-full flex-col rounded-[32px] border border-line bg-cream p-6 sm:p-7 lg:col-span-4">
            <span className="inline-grid size-11 place-items-center rounded-2xl bg-[#24262a] text-[#d4d7dd]">
              <PiggyBank className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-display text-[25px] font-semibold leading-snug tracking-tight text-ink">
              Budgets that nudge before they nag.
            </h3>
            <p className="mt-2.5 text-sm leading-6 text-ink-soft">
              A monthly limit per category, a gentle nudge at 85%, and a clear flag when you cross
              the line.
            </p>
            <div className="mt-6 space-y-3.5">
              {[
                { label: "Groceries", value: "72%", pct: 72, bar: "bg-[#f0f2f5]", tone: "text-ink-soft" },
                { label: "Transport", value: "88%", pct: 88, bar: "bg-saffron", tone: "text-[#d4d7dd]" },
                { label: "Dining out", value: "Over by ₹240", pct: 100, bar: "bg-rose-500", tone: "text-rose-400" },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between gap-2 text-[13px] font-semibold">
                    <span className="text-ink">{row.label}</span>
                    <span className={`text-xs font-bold ${row.tone}`}>{row.value}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper-deep">
                    <div className={`h-full rounded-full ${row.bar}`} style={{ width: `${row.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* bills */}
          <article className="relative flex h-full flex-col overflow-hidden rounded-[32px] bg-[#111214] p-6 text-[#eff0f2] sm:p-7 lg:col-span-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-20 size-52 rounded-full bg-[#8b9099]/35 blur-3xl"
            />
            <div className="relative">
              <span className="inline-grid size-11 place-items-center rounded-2xl bg-white/10 text-[#e6e8ec]">
                <CalendarClock className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-[25px] font-semibold leading-snug tracking-tight">
                Bills that remember themselves.
              </h3>
              <p className="mt-2.5 text-sm leading-6 text-[#d3d6db]/80">
                Rent, Wi-Fi, electricity, recharge. See what’s next, mark it paid in a tap, and it
                lands in expenses automatically.
              </p>
            </div>
            <ul className="relative mt-6 space-y-2">
              <li className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.06] px-3.5 py-2.5">
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold text-[#f2f3f4]">House rent</span>
                  <span className="block text-[11px] text-[#c2c6cc]/60">₹18,000 · 5th</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#8b9099]/40 px-2.5 py-1 text-[11px] font-bold text-[#e5e7eb]">
                  <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                  Paid
                </span>
              </li>
              <li className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.06] px-3.5 py-2.5">
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold text-[#f2f3f4]">Wi-Fi broadband</span>
                  <span className="block text-[11px] text-[#c2c6cc]/60">₹799 · 15th</span>
                </span>
                <span className="inline-flex shrink-0 items-center rounded-full bg-saffron/20 px-2.5 py-1 text-[11px] font-bold text-[#e6e8ec]">
                  Due in 2 days
                </span>
              </li>
              <li className="flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5">
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold text-[#f2f3f4]">Mobile recharge</span>
                  <span className="block text-[11px] text-[#c2c6cc]/60">₹499 · 20th</span>
                </span>
                <span className="inline-flex shrink-0 items-center rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[#d3d6db]/80">
                  Due 28 Dec
                </span>
              </li>
            </ul>
          </article>

          {/* rupees */}
          <article className="flex h-full flex-col rounded-[32px] bg-[#191a1c] p-6 text-ink sm:p-7 lg:col-span-4">
            <div className="flex items-start justify-between gap-3">
              <p className="font-display text-[38px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ink sm:text-[42px]">
                ₹1,23,456
              </p>
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white/10 text-ink">
                <IndianRupee className="size-[18px]" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-1.5 text-xs font-semibold text-ink-soft">
              Indian digit grouping, not 123,456
            </p>
            <h3 className="mt-5 font-display text-[25px] font-semibold leading-snug tracking-tight text-ink">
              Rupees, written the way India does.
            </h3>
            <p className="mt-2.5 text-sm leading-6 text-ink-soft">
              Paise-accurate totals, and months, dates and bill due days that always follow
              Asia/Kolkata.
            </p>
          </article>

          {/* reports */}
          <article className="rounded-[32px] border border-line bg-cream p-6 sm:p-8 lg:col-span-12">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-grid size-11 place-items-center rounded-2xl bg-forest/[0.08] text-forest">
                  <ChartPie className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-[28px] font-semibold leading-tight tracking-tight text-ink sm:text-[32px]">
                  Reports worth actually reading.
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-ink-soft sm:text-[15px]">
                  Six-month cashflow, a category donut, member-by-member spending and the month’s
                  biggest expenses — gathered on one calm page when the month ends.
                </p>
              </div>
              <div
                role="img"
                aria-label="Sample six-month spending trend, with the latest months at the highest levels"
                className="w-full shrink-0 rounded-[26px] bg-[#1b1d20] px-5 pb-4 pt-5 lg:max-w-[380px]"
              >
                <div className="flex items-center justify-between gap-3 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-soft">
                  <span>Spending, last 6 months</span>
                  <span className="text-forest">₹ / month</span>
                </div>
                <div className="mt-4 flex items-end gap-2.5 sm:gap-3">
                  {MONTH_BARS.map((bar) => (
                    <div key={bar.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                      <div className="flex h-[104px] w-full items-end">
                        <div
                          className={`w-full rounded-t-[10px] rounded-b-[4px] ${
                            bar.accent
                              ? "bg-saffron"
                              : bar.strong
                                ? "bg-forest"
                                : "bg-[#f0f2f5]/20"
                          }`}
                          style={{ height: `${bar.height}%` }}
                        />
                      </div>
                      <span
                        className={`text-[11px] font-semibold ${
                          bar.strong || bar.accent ? "text-ink" : "text-ink-soft"
                        }`}
                      >
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* ------------------------------------------------------- statement band */}
      <section className="mx-auto w-full max-w-4xl px-5 pb-6 pt-2 text-center sm:pb-10 lg:pb-14">
        <p className="font-display text-[25px] font-medium leading-[1.28] tracking-[-0.015em] text-ink sm:text-[34px]">
          No bank linking. No receipt scanning. No spreadsheet formulas to babysit.{" "}
          <span className="text-[#d2d5da]">Just the numbers your family talks about each month.</span>
        </p>
      </section>

      {/* -------------------------------------------------------- how it works */}
      <section id="how" className="scroll-mt-28 border-y border-line/70 bg-cream/60">
        <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-14 lg:py-24">
          <div className="lg:col-span-5">
            <p className="text-[13px] font-bold text-[#d2d5da]">Up and running in minutes</p>
            <h2 className="mt-3 font-display text-[34px] font-semibold leading-[1.04] tracking-[-0.025em] text-ink sm:text-[46px]">
              Three steps to a calmer month-end.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-7 text-ink-soft">
              No setup checklists. Create the household, share one code with everyone at home, and
              start logging the chai you bought this morning.
            </p>
            <Link href="/signup" className={buttonClass("primary", "md", "mt-6")}>
              Start your household
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <ol className="lg:col-span-7">
            {STEPS.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[auto_1fr] gap-5 sm:gap-7">
                <div className="flex flex-col items-center">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full border border-forest/15 bg-cream font-display text-[20px] font-semibold text-forest shadow-[0_8px_18px_-12px_rgba(17, 18, 20,0.55)]">
                    {index + 1}
                  </span>
                  {index < STEPS.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="mt-2 w-px flex-1 bg-[repeating-linear-gradient(to_bottom,rgba(241,_242,_243,_0.28)_0_4px,transparent_4px_9px)]"
                    />
                  ) : null}
                </div>
                <div className={index < STEPS.length - 1 ? "pb-9" : ""}>
                  <h3 className="font-display text-[24px] font-semibold leading-snug tracking-tight text-ink sm:text-[28px]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 max-w-xl text-[15px] leading-7 text-ink-soft">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------------------------------------------------- final CTA */}
      <section
        id="start"
        className="mx-auto w-full max-w-[1240px] scroll-mt-28 px-3 py-16 sm:px-6 sm:py-20 lg:py-24"
      >
        <div className="relative overflow-hidden rounded-[36px] bg-[#060607] px-6 py-12 text-[#eff0f2] sm:rounded-[44px] sm:px-12 sm:py-14 lg:px-16 lg:py-16">
          <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-28 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(195, 199, 206,0.4),transparent_65%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 left-1/3 size-[320px] rounded-full bg-[#8b9099]/35 blur-3xl"
          />

          <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <BrandTile className="size-12" />
                <div className="leading-tight">
                  <p className="font-display text-[19px] font-semibold tracking-[-0.02em] text-[#f2f3f4]">
                    Expense Tracker
                  </p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.24em] text-[#c2c6cc]/65">
                    Family ledger
                  </p>
                </div>
              </div>
              <h2 className="mt-7 max-w-2xl font-display text-[34px] font-semibold leading-[1.04] tracking-[-0.025em] sm:text-[48px]">
                Start the ledger your family will actually use.
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-7 text-[#d3d6db]/80">
                Create a household, invite everyone with one code, and add optional sample data if
                you’d like to see the dashboard in action first.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-stretch">
              <Link href="/signup" className={buttonClass("saffron", "lg", "group px-6")}>
                Create your account
                <ArrowRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link href="/login" className={buttonClass("sidebar", "lg", "px-6")}>
                Sign in to your household
              </Link>
              <p className="text-center text-xs text-[#c2c6cc]/65 lg:text-left">
                Free to run locally · Installs as an app
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- footer */}
      <footer className="border-t border-line/70">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xs">
            <Link href="/" className="inline-block" aria-label="Expense Tracker home">
              <BrandLockup className="h-28 w-auto sm:h-32" alt="" />
            </Link>
          </div>
          <div className="flex flex-col gap-4 md:items-end">
            <nav
              className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-ink-soft"
              aria-label="Footer"
            >
              <a href="#features" className="transition hover:text-ink">
                Features
              </a>
              <a href="#how" className="transition hover:text-ink">
                How it works
              </a>
              <Link href="/login" className="transition hover:text-ink">
                Sign in
              </Link>
              <Link href="/signup" className="transition hover:text-ink">
                Create account
              </Link>
            </nav>
            <p className="max-w-md text-xs leading-5 text-ink-soft md:text-right">
              A warm family ledger — rupees in, clarity out. Runs locally with SQLite, or in the
              cloud with Supabase.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
