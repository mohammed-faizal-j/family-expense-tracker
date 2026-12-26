import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { CalendarDays, Plus } from "lucide-react";
import { BillsBoard } from "@/components/bills/BillsBoard";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/Skeleton";
import { buttonClass } from "@/components/ui/button-styles";
import { requireHousehold } from "@/lib/auth";
import { currentMonth, formatDayLong, monthLabel, todayISO } from "@/lib/dates";
import { firstParam } from "@/lib/params";
import { createStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "Bills",
  description: "Track recurring monthly bills, see what is due and mark them paid in one tap.",
};

interface BillsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function BillsPage({ searchParams }: BillsPageProps) {
  return (
    <Suspense fallback={<PageSkeleton cards={3} />}>
      <BillsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function BillsContent({ searchParams }: BillsPageProps) {
  const user = await requireHousehold();
  const params = await searchParams;
  const month = currentMonth();
  const today = todayISO();
  const store = await createStore(user);
  const [bills, categories] = await Promise.all([store.listBills(), store.listCategories()]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={monthLabel(month)}
        title="Bills"
        subtitle="Everything that repeats each month. Mark a bill paid and Expense Tracker records it as an expense on its due date."
        actions={
          <>
            <span className="hidden items-center gap-2 rounded-2xl border border-line bg-cream px-3.5 py-2.5 text-xs font-semibold text-ink-soft sm:inline-flex">
              <CalendarDays className="size-4 text-forest" aria-hidden="true" />
              Today is {formatDayLong(today)}
            </span>
            <Link href="/bills?new=1" className={buttonClass("primary", "md")}>
              <Plus className="size-4" aria-hidden="true" /> Add bill
            </Link>
          </>
        }
      />
      <BillsBoard
        key={firstParam(params.new) === "1" ? "new" : "browse"}
        bills={bills}
        categories={categories}
        month={month}
        monthName={monthLabel(month)}
        today={today}
        currentUserId={user.id}
        isAdmin={user.role === "admin"}
        autoOpenNew={firstParam(params.new) === "1"}
      />
    </div>
  );
}
