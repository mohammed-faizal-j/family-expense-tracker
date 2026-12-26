"use client";

import { useState } from "react";
import { formatINR } from "@/lib/format";
import { monthLabel, monthShortYear } from "@/lib/dates";
import type { MonthCashflow } from "@/lib/finance";

/** Grouped bars for income vs spending across the last six months. */
export function CashflowBars({ data }: { data: MonthCashflow[] }) {
  const [activeIndex, setActiveIndex] = useState(data.length - 1);
  const active = data[activeIndex] ?? data[data.length - 1];
  const max = Math.max(1, ...data.map((item) => Math.max(item.incomePaise, item.expensePaise)));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex items-center gap-4 text-xs font-semibold text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-forest" aria-hidden="true" /> Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-saffron" aria-hidden="true" /> Spending
          </span>
        </div>
        {active ? (
          <p className="text-xs font-medium tabular-nums text-ink-soft" aria-live="polite">
            <span className="font-semibold text-ink">{monthLabel(active.month, "short")}</span>
            {" · "}in {formatINR(active.incomePaise)} · out {formatINR(active.expensePaise)}
          </p>
        ) : null}
      </div>

      <div className="mt-5 flex items-stretch gap-1.5 sm:gap-3">
        {data.map((item, index) => {
          const isActive = index === activeIndex;
          const incomeHeight =
            item.incomePaise > 0 ? Math.max((item.incomePaise / max) * 100, 3) : 1.5;
          const expenseHeight =
            item.expensePaise > 0 ? Math.max((item.expensePaise / max) * 100, 3) : 1.5;
          const label = `${monthLabel(item.month, "short")}: income ${formatINR(item.incomePaise)}, spending ${formatINR(item.expensePaise)}`;
          return (
            <button
              key={item.month}
              type="button"
              aria-label={label}
              aria-pressed={isActive}
              onMouseEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              onClick={() => setActiveIndex(index)}
              className="group flex min-w-0 flex-1 cursor-pointer flex-col items-stretch rounded-xl outline-none"
            >
              <div className="flex h-[188px] items-end justify-center gap-1.5 border-b border-line/80 sm:gap-2.5">
                <span
                  className={`w-[16px] rounded-t-md bg-gradient-to-t from-forest to-[#aeb3bb] transition-all duration-500 sm:w-[22px] ${
                    isActive ? "" : "opacity-45 group-hover:opacity-80"
                  }`}
                  style={{ height: `${incomeHeight}%` }}
                />
                <span
                  className={`w-[16px] rounded-t-md bg-gradient-to-t from-[#a8adb6] to-[#dadde2] transition-all duration-500 sm:w-[22px] ${
                    isActive ? "" : "opacity-45 group-hover:opacity-80"
                  }`}
                  style={{ height: `${expenseHeight}%` }}
                />
              </div>
              <span
                className={`mt-2.5 block truncate text-center text-[11px] font-semibold tabular-nums transition-colors ${
                  isActive ? "text-ink" : "text-ink-soft/60"
                }`}
              >
                {monthShortYear(item.month)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
