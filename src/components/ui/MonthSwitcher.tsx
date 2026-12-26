"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addMonths, currentMonth, monthLabel } from "@/lib/dates";

interface MonthSwitcherProps {
  month: string;
  basePath: "/dashboard" | "/expenses" | "/income" | "/budgets" | "/reports";
  className?: string;
}

const ARROW =
  "grid size-9 place-items-center rounded-xl border border-line bg-[#17171a] text-ink transition hover:border-forest/25 hover:bg-paper-deep/60";

/** Previous / next month stepper. Never navigates past the current month. */
export function MonthSwitcher({ month, basePath, className = "" }: MonthSwitcherProps) {
  const max = currentMonth();
  const previous = addMonths(month, -1);
  const next = addMonths(month, 1);
  const canGoNext = next <= max;

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-2xl border border-line bg-cream p-1 shadow-[0_1px_2px_rgba(241, 242, 243,0.04)] ${className}`}
    >
      <Link
        href={{ pathname: basePath, query: { month: previous } }}
        scroll={false}
        prefetch={false}
        aria-label={`Previous month: ${monthLabel(previous)}`}
        className={ARROW}
      >
        <ChevronLeft className="size-4" />
      </Link>
      <span
        aria-live="polite"
        className="min-w-[124px] px-2 text-center text-sm font-semibold tabular-nums text-ink sm:min-w-[140px]"
      >
        {monthLabel(month)}
      </span>
      {canGoNext ? (
        <Link
          href={{ pathname: basePath, query: { month: next } }}
          scroll={false}
          prefetch={false}
          aria-label={`Next month: ${monthLabel(next)}`}
          className={ARROW}
        >
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span aria-disabled="true" className={`${ARROW} pointer-events-none opacity-35`}>
          <ChevronRight className="size-4" />
        </span>
      )}
    </div>
  );
}
