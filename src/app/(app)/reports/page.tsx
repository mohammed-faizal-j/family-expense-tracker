import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import {
  CalendarRange,
  ChartPie,
  HandCoins,
  Minus,
  PiggyBank,
  Plus,
  ReceiptText,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { CashflowBars } from "@/components/charts/CashflowBars";
import { CategoryDonut } from "@/components/charts/CategoryDonut";
import { MemberSpend } from "@/components/charts/MemberSpend";
import { EmptyState } from "@/components/layout/EmptyState";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/Skeleton";
import { DeltaBadge, StatCard } from "@/components/layout/StatCard";
import { buttonClass } from "@/components/ui/button-styles";
import { MonthSwitcher } from "@/components/ui/MonthSwitcher";
import { requireHousehold } from "@/lib/auth";
import {
  addMonths,
  currentMonth,
  daysInMonth,
  formatDay,
  lastMonths,
  monthLabel,
  monthRange,
  todayISO,
} from "@/lib/dates";
import {
  categoryBreakdown,
  changePct,
  inMonth,
  memberBreakdown,
  monthlyCashflow,
  sumPaise,
} from "@/lib/finance";
import { compactINR, formatINR } from "@/lib/format";
import { resolveMonth } from "@/lib/params";
import { createStore } from "@/lib/store";
import type { Expense } from "@/lib/types";

export const metadata: Metadata = {
  title: "Reports",
  description: "Six-month cashflow, category breakdown, member spending and monthly highlights.",
};

const CARD =
  "rounded-[28px] border border-line bg-cream p-5 shadow-[0_1px_2px_rgba(241, 242, 243,0.03)] sm:p-6";

interface ReportsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function ReportsPage({ searchParams }: ReportsPageProps) {
  return (
    <Suspense fallback={<PageSkeleton cards={4} />}>
      <ReportsContent searchParams={searchParams} />
    </Suspense>
  );
}

function CardHeading({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="min-w-0">
      <h2 className="font-display text-[23px] font-semibold leading-tight tracking-tight text-ink">
        {title}
      </h2>
      {hint ? <p className="mt-1 text-xs leading-5 text-ink-soft">{hint}</p> : null}
    </div>
  );
}

function HighlightRow({
  chip,
  label,
  value,
  detail,
  valueClassName = "",
}: {
  chip: ReactNode;
  label: string;
  value: string;
  detail: string;
  valueClassName?: string;
}) {
  return (
    <li className="flex items-start gap-3 border-b border-line/60 pb-3.5 last:border-b-0 last:pb-0">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-paper-deep text-ink-soft">
        {chip}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">{label}</p>
        <p
          className={`mt-0.5 break-words font-display text-[19px] font-semibold leading-snug tracking-tight text-ink ${valueClassName}`}
        >
          {value}
        </p>
        <p className="mt-1 break-words text-xs leading-5 text-ink-soft">{detail}</p>
      </div>
    </li>
  );
}

async function ReportsContent({ searchParams }: ReportsPageProps) {
  const user = await requireHousehold();
  const params = await searchParams;
  const month = resolveMonth(params.month);
  const thisMonth = currentMonth();
  const today = todayISO();
  const isCurrent = month === thisMonth;
  const selectedLabel = monthLabel(month);
  const prevMonth = addMonths(month, -1);
  const months = lastMonths(month, 6);

  const store = await createStore(user);
  const [expenses, incomes, members] = await Promise.all([
    store.listExpenses({ from: `${months[0]}-01`, to: monthRange(month).to }),
    store.listIncomes({ from: `${months[0]}-01`, to: monthRange(month).to }),
    store.listMembers(),
  ]);

  const monthExpenses = expenses.filter((expense) => inMonth(expense.spentOn, month));
  const prevExpenses = expenses.filter((expense) => inMonth(expense.spentOn, prevMonth));
  const monthIncomes = incomes.filter((income) => inMonth(income.receivedOn, month));
  const prevIncomes = incomes.filter((income) => inMonth(income.receivedOn, prevMonth));

  const spentPaise = sumPaise(monthExpenses);
  const prevSpentPaise = sumPaise(prevExpenses);
  const incomePaise = sumPaise(monthIncomes);
  const prevIncomePaise = sumPaise(prevIncomes);
  const netPaise = incomePaise - spentPaise;
  const prevNetPaise = prevIncomePaise - prevSpentPaise;
  const savingsRate = incomePaise > 0 ? Math.round((netPaise / incomePaise) * 100) : null;

  const cashflow = monthlyCashflow(expenses, incomes, months);
  const slices = categoryBreakdown(monthExpenses);
  const memberSlices = memberBreakdown(monthExpenses, members);
  const income6 = sumPaise(incomes);
  const spent6 = sumPaise(expenses);

  const hasAnyData = expenses.length > 0 || incomes.length > 0;

  // ------------------------------------------------------------- highlights
  const topCategory = slices[0] ?? null;
  const biggestExpense = monthExpenses.reduce<Expense | null>(
    (best, expense) => (!best || expense.amountPaise > best.amountPaise ? expense : best),
    null,
  );
  const elapsedDays = isCurrent ? Number(today.slice(8, 10)) : daysInMonth(month);
  const avgDaily = elapsedDays > 0 ? Math.round(spentPaise / elapsedDays) : 0;
  const mom = changePct(spentPaise, prevSpentPaise);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Six-month view"
        title="Reports"
        subtitle={`Spending, income and who-paid-what for ${selectedLabel}, with the previous five months for context.`}
        actions={<MonthSwitcher month={month} basePath="/reports" />}
      />

      {!hasAnyData ? (
        <EmptyState
          icon={<ChartPie className="size-6" aria-hidden="true" />}
          title="No numbers to crunch yet"
          description={`Nothing has been logged between ${monthLabel(months[0], "short")} and ${monthLabel(month, "short")}. Add a few expenses and income entries and this page will fill up with trends, charts and highlights.`}
          action={
            <>
              <Link href="/expenses?new=1" className={buttonClass("primary", "md")}>
                <Plus className="size-4" aria-hidden="true" /> Add expense
              </Link>
              <Link href="/income?new=1" className={buttonClass("outline", "md")}>
                Add income
              </Link>
            </>
          }
        />
      ) : (
        <>
          {/* ------------------------------------------------------------ KPIs */}
          <div className="stagger-in grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label={`Spent in ${monthLabel(month, "short")}`}
              value={formatINR(spentPaise)}
              icon={<ReceiptText className="size-[18px]" aria-hidden="true" />}
              tone="saffron"
              footer={
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <DeltaBadge pct={mom} invert />
                  <span className="text-ink-soft/50" aria-hidden="true">
                    ·
                  </span>
                  <span>
                    {monthExpenses.length} {monthExpenses.length === 1 ? "expense" : "expenses"}
                  </span>
                </div>
              }
            />
            <StatCard
              label={`Income in ${monthLabel(month, "short")}`}
              value={formatINR(incomePaise)}
              icon={<HandCoins className="size-[18px]" aria-hidden="true" />}
              tone="forest"
              footer={
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <DeltaBadge pct={changePct(incomePaise, prevIncomePaise)} />
                  <span className="text-ink-soft/50" aria-hidden="true">
                    ·
                  </span>
                  <span>
                    {monthIncomes.length} {monthIncomes.length === 1 ? "entry" : "entries"}
                  </span>
                </div>
              }
            />
            <StatCard
              label={netPaise >= 0 ? "Net saved" : "Net overspent"}
              value={formatINR(netPaise)}
              icon={<PiggyBank className="size-[18px]" aria-hidden="true" />}
              tone={netPaise >= 0 ? "forest" : "rose"}
              valueClassName={netPaise < 0 ? "text-rose-400" : ""}
              footer={
                <span>
                  Last month:{" "}
                  <span
                    className={`font-semibold ${prevNetPaise >= 0 ? "text-ink" : "text-rose-400"}`}
                  >
                    {formatINR(prevNetPaise)}
                  </span>
                </span>
              }
            />
            <StatCard
              label="Savings rate"
              value={savingsRate !== null ? `${savingsRate}%` : "—"}
              icon={<Wallet className="size-[18px]" aria-hidden="true" />}
              tone="sky"
              valueClassName={savingsRate !== null && savingsRate < 0 ? "text-rose-400" : ""}
              footer={
                savingsRate === null ? (
                  <span>No income recorded in {monthLabel(month, "short")}</span>
                ) : netPaise < 0 ? (
                  <span>Spending exceeds income by {formatINR(Math.abs(netPaise))}</span>
                ) : (
                  <span>
                    <span className="font-semibold text-ink">{formatINR(netPaise)}</span> kept from{" "}
                    {formatINR(incomePaise)}
                  </span>
                )
              }
            />
          </div>

          {/* ------------------------------------------- cashflow + highlights */}
          <div className="grid gap-5 xl:grid-cols-5">
            <section className={`${CARD} xl:col-span-3`}>
              <CardHeading
                title="Income vs spending"
                hint={`The last six months, ending ${monthLabel(month, "short")}. Hover or tap a month for exact figures.`}
              />
              <div className="mt-5">
                <CashflowBars data={cashflow} />
              </div>
              <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-line/70 pt-4">
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                    6-month income
                  </dt>
                  <dd className="mt-1 font-display text-[20px] font-semibold tabular-nums text-forest">
                    {compactINR(income6)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                    6-month spending
                  </dt>
                  <dd className="mt-1 font-display text-[20px] font-semibold tabular-nums text-ink">
                    {compactINR(spent6)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                    6-month net
                  </dt>
                  <dd
                    className={`mt-1 font-display text-[20px] font-semibold tabular-nums ${
                      income6 - spent6 >= 0 ? "text-forest" : "text-rose-400"
                    }`}
                  >
                    {compactINR(income6 - spent6)}
                  </dd>
                </div>
              </dl>
            </section>

            <section className={`${CARD} xl:col-span-2`}>
              <CardHeading
                title="Month in numbers"
                hint={`The standout figures from ${selectedLabel}.`}
              />
              <ul className="mt-5 space-y-3.5">
                <HighlightRow
                  chip={
                    topCategory ? (
                      <span className="text-base leading-none" aria-hidden="true">
                        {topCategory.icon}
                      </span>
                    ) : (
                      <ChartPie className="size-4" aria-hidden="true" />
                    )
                  }
                  label="Biggest category"
                  value={topCategory ? topCategory.name : "No spending yet"}
                  detail={
                    topCategory
                      ? `${formatINR(topCategory.totalPaise)} · ${Math.round(topCategory.share * 100)}% of spending across ${topCategory.count} ${topCategory.count === 1 ? "expense" : "expenses"}`
                      : `Nothing was spent in ${monthLabel(month, "short")}.`
                  }
                />
                <HighlightRow
                  chip={<ReceiptText className="size-4" aria-hidden="true" />}
                  label="Biggest single expense"
                  value={biggestExpense ? biggestExpense.description : "No expenses yet"}
                  detail={
                    biggestExpense
                      ? `${formatINR(biggestExpense.amountPaise)} · ${biggestExpense.categoryName} · ${formatDay(biggestExpense.spentOn)} · paid by ${biggestExpense.userId === user.id ? "you" : biggestExpense.userName}`
                      : `Nothing was spent in ${monthLabel(month, "short")}.`
                  }
                />
                <HighlightRow
                  chip={<CalendarRange className="size-4" aria-hidden="true" />}
                  label="Average daily spend"
                  value={formatINR(avgDaily)}
                  detail={
                    isCurrent
                      ? `Across ${elapsedDays} ${elapsedDays === 1 ? "day" : "days"} so far this month.`
                      : `Across all ${elapsedDays} days of ${monthLabel(month, "short")}.`
                  }
                />
                <HighlightRow
                  chip={
                    mom === null || mom === 0 ? (
                      <Minus className="size-4" aria-hidden="true" />
                    ) : mom > 0 ? (
                      <TrendingUp className="size-4" aria-hidden="true" />
                    ) : (
                      <TrendingDown className="size-4" aria-hidden="true" />
                    )
                  }
                  label={`Compared with ${monthLabel(prevMonth, "short")}`}
                  value={
                    mom === null
                      ? prevSpentPaise === 0
                        ? "No spending either month"
                        : "Nothing spent last month"
                      : mom === 0
                        ? "Flat month on month"
                        : `${mom > 0 ? "Up" : "Down"} ${Math.abs(mom)}%`
                  }
                  valueClassName={mom === null || mom === 0 ? "" : mom > 0 ? "text-rose-400" : "text-forest"}
                  detail={`Spending was ${formatINR(prevSpentPaise)} in ${monthLabel(prevMonth, "short")} and ${formatINR(spentPaise)} in ${monthLabel(month, "short")}.`}
                />
              </ul>
            </section>
          </div>

          {/* ------------------------------------------- category + members */}
          <div className="grid gap-5 lg:grid-cols-2">
            <section className={CARD}>
              <CardHeading
                title="Where the money went"
                hint={`Spending by category in ${selectedLabel}. The five biggest categories are shown, the rest fold into “Others”.`}
              />
              <div className="mt-6">
                <CategoryDonut slices={slices} totalPaise={spentPaise} />
              </div>
            </section>
            <section className={CARD}>
              <CardHeading
                title="Who spent what"
                hint={`${monthExpenses.length} ${monthExpenses.length === 1 ? "expense" : "expenses"} logged in ${selectedLabel}, grouped by family member.`}
              />
              <div className="mt-6">
                <MemberSpend slices={memberSlices} totalPaise={spentPaise} />
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
