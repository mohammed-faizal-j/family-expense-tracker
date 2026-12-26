import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { IncomeBrowser } from "@/components/income/IncomeBrowser";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/Skeleton";
import { buttonClass } from "@/components/ui/button-styles";
import { MonthSwitcher } from "@/components/ui/MonthSwitcher";
import { requireHousehold } from "@/lib/auth";
import { currentMonth, monthLabel, monthRange, todayISO } from "@/lib/dates";
import { firstParam, resolveMonth } from "@/lib/params";
import { createStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "Income",
  description: "Track salaries, rent, tuition and every other source of household income.",
};

interface IncomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function IncomePage({ searchParams }: IncomePageProps) {
  return (
    <Suspense fallback={<PageSkeleton cards={3} />}>
      <IncomeContent searchParams={searchParams} />
    </Suspense>
  );
}

async function IncomeContent({ searchParams }: IncomePageProps) {
  const user = await requireHousehold();
  const params = await searchParams;
  const month = resolveMonth(params.month);
  const isCurrent = month === currentMonth();
  const store = await createStore(user);
  const [members, incomes] = await Promise.all([
    store.listMembers(),
    store.listIncomes(monthRange(month)),
  ]);

  const sorted = [...incomes].sort(
    (a, b) => b.receivedOn.localeCompare(a.receivedOn) || b.createdAt.localeCompare(a.createdAt),
  );
  const defaultDate = isCurrent ? todayISO() : `${month}-01`;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Money in"
        title="Income"
        subtitle={
          isCurrent
            ? "Salaries, tuition, rent or freelance work — record everything that came into the household this month."
            : `Everything the household received in ${monthLabel(month)}, by source and by member.`
        }
        actions={
          <>
            <MonthSwitcher month={month} basePath="/income" />
            <Link
              href={isCurrent ? "/income?new=1" : `/income?month=${month}&new=1`}
              className={buttonClass("primary", "md")}
            >
              <Plus className="size-4" aria-hidden="true" /> Add income
            </Link>
          </>
        }
      />

      <IncomeBrowser
        key={firstParam(params.new) === "1" ? "new" : "browse"}
        month={month}
        monthName={monthLabel(month)}
        defaultDate={defaultDate}
        autoOpenNew={firstParam(params.new) === "1"}
        incomes={sorted}
        members={members.map((member) => ({ id: member.id, fullName: member.fullName }))}
        currentUserId={user.id}
        isAdmin={user.role === "admin"}
      />
    </div>
  );
}
