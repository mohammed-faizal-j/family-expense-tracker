import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  HandCoins,
  PiggyBank,
  Plus,
  ReceiptText,
  Sparkles,
  Users,
} from "lucide-react";
import { seedSampleDataAction } from "@/actions/seed";
import { CategoryDonut } from "@/components/charts/CategoryDonut";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/Skeleton";
import { DeltaBadge, StatCard } from "@/components/layout/StatCard";
import { ActionButton } from "@/components/ui/ActionButton";
import { buttonClass } from "@/components/ui/button-styles";
import { MonthSwitcher } from "@/components/ui/MonthSwitcher";
import { requireHousehold } from "@/lib/auth";
import {
  addMonths,
  currentMonth,
  formatDayShort,
  monthLabel,
  todayISO,
} from "@/lib/dates";
import {
  billStatus,
  budgetTotals,
  buildBudgetRows,
  categoryBreakdown,
  changePct,
  dueLabel,
  inMonth,
  sumPaise,
  type BillState,
  type BudgetRow,
} from "@/lib/finance";
import { formatINR, withAlpha } from "@/lib/format";
import { resolveMonth } from "@/lib/params";
import { createStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your household’s income, spending, budgets and bills at a glance.",
};

const CARD =
  "rounded-[28px] border border-line bg-cream p-5 shadow-[0_1px_2px_rgba(241, 242, 243,0.03)] sm:p-6";

const BILL_TONE: Record<BillState, string> = {
  paid: "text-forest",
  overdue: "font-semibold text-rose-400",
  "due-soon": "font-semibold text-[#d4d7dd]",
  upcoming: "text-ink-soft",
};

const BILL_ORDER: Record<BillState, number> = {
  overdue: 0,
  "due-soon": 1,
  upcoming: 2,
  paid: 3,
};

interface DashboardPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function DashboardPage({ searchParams }: DashboardPageProps) {
  return (
    <Suspense fallback={<PageSkeleton cards={3} />}>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

function CardHeading({
  title,
  hint,
  href,
  linkLabel,
}: {
  title: string;
  hint?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-display text-[23px] font-semibold leading-tight tracking-tight text-ink">
          {title}
        </h2>
        {hint ? <p className="mt-1 text-xs leading-5 text-ink-soft">{hint}</p> : null}
      </div>
      {href && linkLabel ? (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-1.5 py-1 text-xs font-bold text-forest transition hover:bg-forest/[0.06]"
        >
          {linkLabel}
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

type ActivityItem =
  | {
      kind: "expense";
      id: string;
      date: string;
      createdAt: string;
      title: string;
      meta: string;
      amountPaise: number;
      icon: string;
      color: string;
    }
  | {
      kind: "income";
      id: string;
      date: string;
      createdAt: string;
      title: string;
      meta: string;
      amountPaise: number;
    };

async function DashboardContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireHousehold();
  const params = await searchParams;
  const month = resolveMonth(params.month);
  const thisMonth = currentMonth();
  const today = todayISO();
  const prevMonth = addMonths(month, -1);
  const selectedLabel = monthLabel(month);
  const isCurrent = month === thisMonth;

  const store = await createStore(user);
  const [allExpenses, allIncomes, bills, budgets, categories] = await Promise.all([
    store.listExpenses(),
    store.listIncomes(),
    store.listBills(),
    store.listBudgets(),
    store.listCategories(),
  ]);

  const monthExpenses = allExpenses.filter((expense) => inMonth(expense.spentOn, month));
  const prevExpenses = allExpenses.filter((expense) => inMonth(expense.spentOn, prevMonth));
  const monthIncomes = allIncomes.filter((income) => inMonth(income.receivedOn, month));
  const prevIncomes = allIncomes.filter((income) => inMonth(income.receivedOn, prevMonth));

  const incomePaise = sumPaise(monthIncomes);
  const prevIncomePaise = sumPaise(prevIncomes);
  const spentPaise = sumPaise(monthExpenses);
  const prevSpentPaise = sumPaise(prevExpenses);
  const netPaise = incomePaise - spentPaise;
  const prevNetPaise = prevIncomePaise - prevSpentPaise;
  const netDiff = netPaise - prevNetPaise;
  const savingsRate = incomePaise > 0 ? Math.round((netPaise / incomePaise) * 100) : null;

  const isFresh =
    allExpenses.length === 0 &&
    allIncomes.length === 0 &&
    bills.length === 0 &&
    budgets.length === 0;

  const slices = categoryBreakdown(monthExpenses);
  const budgetRows = buildBudgetRows(categories, budgets, monthExpenses);
  const totals = budgetTotals(budgetRows);
  const trackedBudgets = budgetRows.filter((row) => row.budgetId !== null);

  const billRows = bills
    .map((bill) => ({ bill, status: billStatus(bill, thisMonth, today) }))
    .sort(
      (a, b) =>
        BILL_ORDER[a.status.state] - BILL_ORDER[b.status.state] ||
        a.status.dueDate.localeCompare(b.status.dueDate) ||
        a.bill.name.localeCompare(b.bill.name),
    );
  const unpaidBills = billRows.filter((row) => !row.status.paid);
  const unpaidTotal = sumPaise(unpaidBills.map((row) => row.bill));
  const overdueCount = unpaidBills.filter((row) => row.status.state === "overdue").length;

  const activity: ActivityItem[] = [
    ...monthExpenses.map<ActivityItem>((expense) => ({
      kind: "expense",
      id: expense.id,
      date: expense.spentOn,
      createdAt: expense.createdAt,
      title: expense.description,
      meta: `${expense.categoryName} · Paid by ${expense.userId === user.id ? "you" : expense.userName}`,
      amountPaise: expense.amountPaise,
      icon: expense.categoryIcon,
      color: expense.categoryColor,
    })),
    ...monthIncomes.map<ActivityItem>((income) => ({
      kind: "income",
      id: income.id,
      date: income.receivedOn,
      createdAt: income.createdAt,
      title: income.source,
      meta: `Income · Received by ${income.userId === user.id ? "you" : income.userName}`,
      amountPaise: income.amountPaise,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  const addExpenseHref = isCurrent ? "/expenses?new=1" : `/expenses?month=${month}&new=1`;
  const addIncomeHref = isCurrent ? "/income?new=1" : `/income?month=${month}&new=1`;
  const firstName = user.fullName.trim().split(/\s+/)[0] || "there";
  const householdName = user.householdName ?? "household";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={selectedLabel}
        title={`Hello, ${firstName}.`}
        subtitle={
          isCurrent
            ? `Here’s how the ${householdName} household’s money is moving this month.`
            : `A look back at how the ${householdName} household’s money moved in ${selectedLabel}.`
        }
        actions={
          <>
            <MonthSwitcher month={month} basePath="/dashboard" />
            <Link href={addExpenseHref} className={buttonClass("primary", "md")}>
              <Plus className="size-4" aria-hidden="true" /> Add expense
            </Link>
          </>
        }
      />

      {isFresh ? (
        <GettingStartedCard addExpenseHref={addExpenseHref} addIncomeHref={addIncomeHref} />
      ) : null}

      {/* ------------------------------------------------------------ KPIs */}
      <div className="stagger-in grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Income"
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
          label="Spent"
          value={formatINR(spentPaise)}
          icon={<ReceiptText className="size-[18px]" aria-hidden="true" />}
          tone="saffron"
          footer={
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <DeltaBadge pct={changePct(spentPaise, prevSpentPaise)} invert />
              <span className="text-ink-soft/50" aria-hidden="true">
                ·
              </span>
              <span>
                {monthExpenses.length} {monthExpenses.length === 1 ? "expense" : "expenses"}
                {slices.length > 0
                  ? ` in ${slices.length} ${slices.length === 1 ? "category" : "categories"}`
                  : ""}
              </span>
            </div>
          }
        />
        <StatCard
          label={netPaise >= 0 ? "Left over" : "Overspent"}
          value={formatINR(netPaise)}
          icon={<PiggyBank className="size-[18px]" aria-hidden="true" />}
          tone={netPaise >= 0 ? "forest" : "rose"}
          valueClassName={netPaise < 0 ? "text-rose-400" : ""}
          className="sm:col-span-2 xl:col-span-1"
          footer={
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {savingsRate !== null ? (
                <span>
                  <span className="font-bold text-ink">{savingsRate}%</span> of income kept
                </span>
              ) : (
                <span>No income recorded</span>
              )}
              <span className="text-ink-soft/50" aria-hidden="true">
                ·
              </span>
              <span
                className={
                  netDiff > 0
                    ? "font-semibold text-forest"
                    : netDiff < 0
                      ? "font-semibold text-rose-400"
                      : ""
                }
              >
                {netDiff === 0
                  ? "Same as last month"
                  : `${formatINR(Math.abs(netDiff))} ${netDiff > 0 ? "better" : "worse"} than last month`}
              </span>
            </div>
          }
        />
      </div>

      {/* --------------------------------------------- spending + budgets */}
      <div className="grid gap-5 xl:grid-cols-5">
        <section className={`${CARD} xl:col-span-3`}>
          <CardHeading
            title="Spending by category"
            hint={
              spentPaise > 0
                ? `Where ${formatINR(spentPaise)} went in ${selectedLabel}.`
                : `No spending recorded in ${selectedLabel} yet.`
            }
            href={`/reports?month=${month}`}
            linkLabel="Reports"
          />
          <div className="mt-5">
            <CategoryDonut slices={slices} totalPaise={spentPaise} />
          </div>
        </section>

        <section className={`${CARD} xl:col-span-2`}>
          <CardHeading
            title="Budget snapshot"
            hint={
              trackedBudgets.length > 0
                ? `${trackedBudgets.length} ${trackedBudgets.length === 1 ? "category" : "categories"} budgeted for every month.`
                : "Monthly limits repeat for every month."
            }
            href={`/budgets?month=${month}`}
            linkLabel="Budgets"
          />
          {trackedBudgets.length === 0 ? (
            <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-line bg-paper/50 px-4 py-7 text-center">
              <span className="grid size-11 place-items-center rounded-2xl bg-[#24262a] text-[#d7dae0]">
                <PiggyBank className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">No budgets set yet</p>
              <p className="mt-1 max-w-[240px] text-xs leading-5 text-ink-soft">
                Decide how much each category can use this month and we’ll track it for you.
              </p>
              <Link href="/budgets" className={buttonClass("outline", "sm", "mt-3.5")}>
                Set budgets
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">
                    {formatINR(totals.spentPaise)}{" "}
                    <span className="font-medium text-ink-soft">
                      of {formatINR(totals.limitPaise)}
                    </span>
                  </p>
                  <span
                    className={`text-xs font-bold tabular-nums ${
                      totals.pct > 100
                        ? "text-rose-400"
                        : totals.pct >= 85
                          ? "text-[#d4d7dd]"
                          : "text-forest"
                    }`}
                  >
                    {totals.pct}%
                  </span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-paper-deep">
                  <div
                    className={`h-full rounded-full ${
                      totals.pct > 100
                        ? "bg-rose-500"
                        : totals.pct >= 85
                          ? "bg-[#c3c7ce]"
                          : "bg-forest"
                    }`}
                    style={{ width: `${Math.min(Math.max(totals.pct, 0), 100)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-ink-soft">
                  {totals.remainingPaise >= 0
                    ? `${formatINR(totals.remainingPaise)} left across budgeted categories`
                    : `${formatINR(Math.abs(totals.remainingPaise))} over the budgeted total`}
                </p>
              </div>

              <ul className="space-y-3">
                {trackedBudgets.slice(0, 4).map((row) => (
                  <BudgetMiniRow key={row.category.id} row={row} />
                ))}
              </ul>

              {trackedBudgets.length > 4 ? (
                <Link
                  href={`/budgets?month=${month}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
                >
                  +{trackedBudgets.length - 4} more budgeted{" "}
                  {trackedBudgets.length - 4 === 1 ? "category" : "categories"}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          )}
        </section>
      </div>

      {/* ---------------------------------------------- activity + bills */}
      <div className="grid gap-5 xl:grid-cols-5">
        <section className={`${CARD} xl:col-span-3`}>
          <CardHeading
            title="Recent activity"
            hint={`Latest expenses and income logged in ${selectedLabel}.`}
            href={`/expenses?month=${month}`}
            linkLabel="View expenses"
          />
          {activity.length === 0 ? (
            <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-line bg-paper/50 px-4 py-8 text-center">
              <span className="grid size-11 place-items-center rounded-2xl bg-paper-deep text-ink-soft">
                <ReceiptText className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">
                Nothing logged in {monthLabel(month, "short")} yet
              </p>
              <p className="mt-1 max-w-xs text-xs leading-5 text-ink-soft">
                Add an expense or income entry and it will show up here right away.
              </p>
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                <Link href={addExpenseHref} className={buttonClass("primary", "sm")}>
                  <Plus className="size-3.5" aria-hidden="true" /> Add expense
                </Link>
                <Link href={addIncomeHref} className={buttonClass("outline", "sm")}>
                  Add income
                </Link>
              </div>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-line/60">
              {activity.map((item) => (
                <li key={`${item.kind}-${item.id}`} className="flex items-center gap-3 py-3">
                  {item.kind === "expense" ? (
                    <span
                      className="grid size-10 shrink-0 place-items-center rounded-2xl text-[17px]"
                      style={{ backgroundColor: withAlpha(item.color, 0.16) }}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                  ) : (
                    <span
                      className="grid size-10 shrink-0 place-items-center rounded-2xl bg-forest/[0.08] text-forest"
                      aria-hidden="true"
                    >
                      <HandCoins className="size-[18px]" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 truncate text-xs text-ink-soft">{item.meta}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className={`text-sm font-bold tabular-nums ${
                        item.kind === "income" ? "text-forest" : "text-ink"
                      }`}
                    >
                      {item.kind === "income" ? "+" : "−"}
                      {formatINR(item.amountPaise)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-soft">
                      {formatDayShort(item.date)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={`${CARD} xl:col-span-2`}>
          <CardHeading
            title="Bills this month"
            hint={
              bills.length === 0
                ? `Recurring bills for ${monthLabel(thisMonth)}.`
                : unpaidBills.length === 0
                  ? `All ${bills.length} bills are paid for ${monthLabel(thisMonth)}.`
                  : `${formatINR(unpaidTotal)} still to pay across ${unpaidBills.length} ${
                      unpaidBills.length === 1 ? "bill" : "bills"
                    }${overdueCount > 0 ? ` · ${overdueCount} overdue` : ""}.`
            }
            href="/bills"
            linkLabel="Bills"
          />
          {bills.length === 0 ? (
            <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-line bg-paper/50 px-4 py-7 text-center">
              <span className="grid size-11 place-items-center rounded-2xl bg-[#24262a] text-[#d7dae0]">
                <CalendarClock className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">No recurring bills yet</p>
              <p className="mt-1 max-w-[240px] text-xs leading-5 text-ink-soft">
                Add rent, electricity, Wi-Fi or recharges so they never slip your mind.
              </p>
              <Link href="/bills?new=1" className={buttonClass("outline", "sm", "mt-3.5")}>
                <Plus className="size-3.5" aria-hidden="true" /> Add a bill
              </Link>
            </div>
          ) : (
            <>
              <ul className="mt-4 space-y-1">
                {billRows.slice(0, 4).map(({ bill, status }) => (
                  <li key={bill.id} className="flex items-center gap-3 py-2.5">
                    <span
                      className="grid size-10 shrink-0 place-items-center rounded-2xl text-[17px]"
                      style={{ backgroundColor: withAlpha(bill.categoryColor, 0.16) }}
                      aria-hidden="true"
                    >
                      {bill.categoryIcon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{bill.name}</p>
                      <p className={`mt-0.5 truncate text-xs ${BILL_TONE[status.state]}`}>
                        {dueLabel(status)}
                        {status.paid
                          ? ` by ${bill.lastPaidBy === user.id ? "you" : (bill.lastPaidByName ?? "a member")}`
                          : ` · ${formatDayShort(status.dueDate)}`}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
                      {formatINR(bill.amountPaise)}
                    </span>
                  </li>
                ))}
              </ul>
              {billRows.length > 4 ? (
                <Link
                  href="/bills"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
                >
                  +{billRows.length - 4} more {billRows.length - 4 === 1 ? "bill" : "bills"}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              ) : null}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function BudgetMiniRow({ row }: { row: BudgetRow }) {
  const over = row.state === "over";
  const bar =
    row.state === "over"
      ? "bg-rose-500"
      : row.state === "near"
        ? "bg-[#c3c7ce]"
        : "bg-forest";
  return (
    <li>
      <div className="flex items-center gap-2.5">
        <span
          className="grid size-8 shrink-0 place-items-center rounded-xl text-[15px]"
          style={{ backgroundColor: withAlpha(row.category.color, 0.16) }}
          aria-hidden="true"
        >
          {row.category.icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate text-[13px] font-semibold text-ink">{row.category.name}</p>
            <p className="shrink-0 text-xs tabular-nums text-ink-soft">
              <span className={`font-bold ${over ? "text-rose-400" : "text-ink"}`}>
                {formatINR(row.spentPaise)}
              </span>{" "}
              / {formatINR(row.limitPaise ?? 0)}
            </p>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-deep">
            <div
              className={`h-full rounded-full ${bar}`}
              style={{ width: `${Math.min(Math.max(row.pct, 0), 100)}%` }}
            />
          </div>
        </div>
      </div>
    </li>
  );
}

function GettingStartedCard({
  addExpenseHref,
  addIncomeHref,
}: {
  addExpenseHref: string;
  addIncomeHref: string;
}) {
  const steps: Array<{ href: string; label: string; hint: string; icon: ReactNode }> = [
    {
      href: addExpenseHref,
      label: "Log your first expense",
      hint: "Pick a category, enter the amount and who paid.",
      icon: <ReceiptText className="size-4" aria-hidden="true" />,
    },
    {
      href: addIncomeHref,
      label: "Record household income",
      hint: "Salary, tuition, rent — whatever comes in.",
      icon: <HandCoins className="size-4" aria-hidden="true" />,
    },
    {
      href: "/budgets",
      label: "Set monthly budgets",
      hint: "A limit per category that repeats every month.",
      icon: <PiggyBank className="size-4" aria-hidden="true" />,
    },
    {
      href: "/settings",
      label: "Invite your family",
      hint: "Share the invite code so everyone logs their own spends.",
      icon: <Users className="size-4" aria-hidden="true" />,
    },
  ];

  return (
    <section className="relative overflow-hidden rounded-[30px] bg-[#111214] p-6 text-[#f2f3f4] shadow-[0_30px_60px_-40px_rgba(17, 18, 20,0.7)] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-[radial-gradient(circle,rgba(195, 199, 206,0.35),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 size-56 rounded-full bg-[#8b9099]/40 blur-3xl"
      />
      <div className="relative grid gap-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#e6e8ec]">
            <Sparkles className="size-3" aria-hidden="true" />
            Getting started
          </p>
          <h2 className="mt-4 font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.01em] sm:text-[36px]">
            Your ledger is empty — a clean slate.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#d0d3d9]/75">
            Add your first expense and income, set a budget or a recurring bill. Or load three
            months of realistic sample data to see the dashboard, budgets and reports in action.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <ActionButton
              action={seedSampleDataAction}
              variant="saffron"
              size="md"
              successMessage="Sample data loaded — explore the dashboard, budgets and reports."
            >
              <Sparkles className="size-4" aria-hidden="true" /> Load sample data
            </ActionButton>
            <Link href={addExpenseHref} className={buttonClass("sidebar", "md")}>
              <Plus className="size-4" aria-hidden="true" /> Add expense
            </Link>
          </div>
          <p className="mt-3 text-xs leading-5 text-[#d0d3d9]/55">
            Sample data only loads while the household has no expenses, income, bills or budgets.
          </p>
        </div>

        <ul className="grid gap-2.5">
          {steps.map((step) => (
            <li key={step.label}>
              <Link
                href={step.href}
                className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 transition hover:border-white/20 hover:bg-white/[0.11]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-saffron">
                  {step.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#f2f3f4]">{step.label}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-[#d0d3d9]/65">
                    {step.hint}
                  </span>
                </span>
                <ArrowRight
                  className="size-4 shrink-0 text-[#d0d3d9]/50 transition group-hover:translate-x-0.5 group-hover:text-saffron"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
