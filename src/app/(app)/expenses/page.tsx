import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ExpensesBrowser } from "@/components/expenses/ExpensesBrowser";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/Skeleton";
import { buttonClass } from "@/components/ui/button-styles";
import { MonthSwitcher } from "@/components/ui/MonthSwitcher";
import { requireHousehold } from "@/lib/auth";
import { currentMonth, monthLabel, monthRange, todayISO } from "@/lib/dates";
import { firstParam, resolveMonth } from "@/lib/params";
import { createStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "Expenses",
  description: "Browse, search and log household expenses by month.",
};

interface ExpensesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function ExpensesPage({ searchParams }: ExpensesPageProps) {
  return (
    <Suspense fallback={<PageSkeleton cards={3} />}>
      <ExpensesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ExpensesContent({ searchParams }: ExpensesPageProps) {
  const user = await requireHousehold();
  const params = await searchParams;
  const month = resolveMonth(params.month);
  const thisMonth = currentMonth();
  const isCurrent = month === thisMonth;
  const store = await createStore(user);
  const [categories, members, expenses] = await Promise.all([
    store.listCategories(),
    store.listMembers(),
    store.listExpenses(monthRange(month)),
  ]);

  const sorted = [...expenses].sort(
    (a, b) => b.spentOn.localeCompare(a.spentOn) || b.createdAt.localeCompare(a.createdAt),
  );

  // Current month defaults to today; past months default to their first day.
  const defaultDate = isCurrent ? todayISO() : `${month}-01`;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Spending ledger"
        title="Expenses"
        subtitle={
          isCurrent
            ? `Everything the household has spent this month — tagged by category and by who paid.`
            : `Everything the household spent in ${monthLabel(month)} — tagged by category and by who paid.`
        }
        actions={
          <>
            <MonthSwitcher month={month} basePath="/expenses" />
            <Link
              href={isCurrent ? "/expenses?new=1" : `/expenses?month=${month}&new=1`}
              className={buttonClass("primary", "md")}
            >
              <Plus className="size-4" aria-hidden="true" /> Add expense
            </Link>
          </>
        }
      />

      <ExpensesBrowser
        key={firstParam(params.new) === "1" ? "new" : "browse"}
        month={month}
        monthName={monthLabel(month)}
        today={todayISO()}
        defaultDate={defaultDate}
        autoOpenNew={firstParam(params.new) === "1"}
        expenses={sorted}
        categories={categories}
        members={members.map((member) => ({ id: member.id, fullName: member.fullName }))}
        currentUserId={user.id}
        isAdmin={user.role === "admin"}
      />
    </div>
  );
}
