import type { Metadata } from "next";
import { Suspense } from "react";
import { BudgetsBoard } from "@/components/budgets/BudgetsBoard";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/Skeleton";
import { MonthSwitcher } from "@/components/ui/MonthSwitcher";
import { requireHousehold } from "@/lib/auth";
import { monthLabel, monthRange } from "@/lib/dates";
import { buildBudgetRows } from "@/lib/finance";
import { resolveMonth } from "@/lib/params";
import { createStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "Budgets",
  description: "Set a monthly spending limit for each category and track how much is left.",
};

interface BudgetsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function BudgetsPage({ searchParams }: BudgetsPageProps) {
  return (
    <Suspense fallback={<PageSkeleton cards={2} />}>
      <BudgetsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function BudgetsContent({ searchParams }: BudgetsPageProps) {
  const user = await requireHousehold();
  const params = await searchParams;
  const month = resolveMonth(params.month);
  const store = await createStore(user);
  const [categories, budgets, monthExpenses] = await Promise.all([
    store.listCategories(),
    store.listBudgets(),
    store.listExpenses(monthRange(month)),
  ]);
  const rows = buildBudgetRows(categories, budgets, monthExpenses);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Spending plan"
        title="Budgets"
        subtitle="Set a monthly limit for each category. It repeats every month, so set it once and keep an eye on the bars."
        actions={<MonthSwitcher month={month} basePath="/budgets" />}
      />
      <BudgetsBoard rows={rows} monthName={monthLabel(month)} />
    </div>
  );
}
