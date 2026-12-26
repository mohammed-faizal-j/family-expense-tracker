"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, ReceiptIndianRupee, ReceiptText, Search, Trash2, X } from "lucide-react";
import { deleteExpenseAction } from "@/actions/expenses";
import { ActionButton } from "@/components/ui/ActionButton";
import { buttonClass } from "@/components/ui/button-styles";
import { Input, Select } from "@/components/ui/form";
import { categoryBreakdown, sumPaise } from "@/lib/finance";
import { daysBetween, formatDay, formatDayShort, weekdayShort } from "@/lib/dates";
import { formatINR, withAlpha } from "@/lib/format";
import type { Category, Expense, Member } from "@/lib/types";
import { ExpenseDialog } from "./ExpenseDialog";

type DialogState = { mode: "new" } | { mode: "edit"; expense: Expense } | null;

interface ExpensesBrowserProps {
  month: string;
  monthName: string;
  today: string;
  defaultDate: string;
  autoOpenNew: boolean;
  expenses: Expense[];
  categories: Category[];
  members: Pick<Member, "id" | "fullName">[];
  currentUserId: string;
  isAdmin: boolean;
}

function dateHeading(iso: string, today: string): string {
  const diff = daysBetween(iso, today);
  if (diff === 0) return `Today · ${formatDayShort(iso)}`;
  if (diff === 1) return `Yesterday · ${formatDayShort(iso)}`;
  return `${weekdayShort(iso)} · ${formatDay(iso)}`;
}

function StatTile({
  icon,
  label,
  value,
  sub,
  tint,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  sub?: string;
  tint: "saffron" | "forest" | "neutral";
}) {
  const tints = {
    saffron: "bg-[#24262a] text-[#d7dae0]",
    forest: "bg-forest/[0.08] text-forest",
    neutral: "bg-paper-deep text-ink-soft",
  } as const;
  return (
    <div className="flex items-start gap-3.5 rounded-3xl border border-line bg-cream p-4 sm:p-5">
      <span className={`grid size-10 shrink-0 place-items-center rounded-2xl ${tints[tint]}`}>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">{label}</p>
        <p className="mt-1 truncate font-display text-[24px] font-semibold leading-tight tabular-nums text-ink">
          {value}
        </p>
        {sub ? <p className="mt-1 truncate text-xs text-ink-soft">{sub}</p> : null}
      </div>
    </div>
  );
}

export function ExpensesBrowser({
  month,
  monthName,
  today,
  defaultDate,
  autoOpenNew,
  expenses,
  categories,
  members,
  currentUserId,
  isAdmin,
}: ExpensesBrowserProps) {
  const router = useRouter();
  // Pages remount this component with a "new" key when the URL carries ?new=1.
  const [dialog, setDialog] = useState<DialogState>(() =>
    autoOpenNew ? { mode: "new" } : null,
  );
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Close the dialog, and if it was opened from ?new=1, clean the URL. The page
  // then remounts us with the "browse" key, which resets the state cleanly.
  const closeDialog = () => {
    setDialog(null);
    if (autoOpenNew) router.replace(`/expenses?month=${month}`, { scroll: false });
  };

  const total = useMemo(() => sumPaise(expenses), [expenses]);
  const topCategory = useMemo(() => categoryBreakdown(expenses)[0], [expenses]);
  const average = expenses.length > 0 ? Math.round(total / expenses.length) : 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return expenses.filter((expense) => {
      if (categoryFilter !== "all" && expense.categoryId !== categoryFilter) return false;
      if (!q) return true;
      const haystack = `${expense.description} ${expense.categoryName} ${expense.userName} ${expense.notes ?? ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [expenses, query, categoryFilter]);

  const groups = useMemo(() => {
    const byDate = new Map<string, Expense[]>();
    for (const expense of filtered) {
      const list = byDate.get(expense.spentOn);
      if (list) list.push(expense);
      else byDate.set(expense.spentOn, [expense]);
    }
    return Array.from(byDate.entries());
  }, [filtered]);

  const filtering = query.trim() !== "" || categoryFilter !== "all";

  return (
    <div className="space-y-5">
      <div className="stagger-in grid gap-3 sm:grid-cols-3">
        <StatTile
          icon={<ReceiptIndianRupee className="size-[19px]" />}
          label="Spent this month"
          value={formatINR(total)}
          sub={`${expenses.length} ${expenses.length === 1 ? "expense" : "expenses"} logged`}
          tint="saffron"
        />
        <StatTile
          icon={<ReceiptText className="size-[19px]" />}
          label="Average expense"
          value={expenses.length > 0 ? formatINR(average) : "—"}
          sub={
            topCategory
              ? `Top: ${topCategory.icon} ${topCategory.name} (${Math.round(topCategory.share * 100)}%)`
              : "Nothing logged yet"
          }
          tint="forest"
        />
        <StatTile
          icon={
            <span className="text-[19px] leading-none" aria-hidden="true">
              {topCategory?.icon ?? "📦"}
            </span>
          }
          label="Biggest category"
          value={topCategory ? topCategory.name : "—"}
          sub={topCategory ? `${formatINR(topCategory.totalPaise)} across ${topCategory.count} ${topCategory.count === 1 ? "entry" : "entries"}` : "Add an expense to see"}
          tint="neutral"
        />
      </div>

      {expenses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-line bg-cream/70 px-6 py-14 text-center">
          <span className="grid size-16 place-items-center rounded-3xl bg-[#24262a] text-[#d7dae0]">
            <ReceiptText className="size-7" />
          </span>
          <h2 className="mt-4 font-display text-[26px] font-semibold text-ink">
            No expenses in {monthName}
          </h2>
          <p className="mt-1.5 max-w-sm text-sm leading-6 text-ink-soft">
            Log what the household spent and it will show up here, in budgets and in reports.
          </p>
          <button
            type="button"
            onClick={() => setDialog({ mode: "new" })}
            className={buttonClass("primary", "md", "mt-5")}
          >
            <Plus className="size-4" /> Add first expense
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/70"
                aria-hidden="true"
              />
              <Input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search description, category or member…"
                aria-label="Search expenses"
                className="h-11 pl-10 pr-9 text-sm"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-soft/70 hover:bg-ink/5 hover:text-ink"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </div>
            <Select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filter by category"
              className="h-11 text-sm sm:w-[210px]"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.icon} {category.name}
                </option>
              ))}
            </Select>
          </div>

          {filtering ? (
            <div className="flex items-center justify-between gap-3 text-xs text-ink-soft">
              <span>
                Showing {filtered.length} of {expenses.length} expenses
              </span>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategoryFilter("all");
                }}
                className="font-semibold text-forest hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : null}

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-line bg-cream/70 px-6 py-12 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-paper-deep text-ink-soft">
                <Search className="size-5" />
              </span>
              <p className="mt-3 font-display text-xl font-semibold text-ink">
                Nothing matches those filters
              </p>
              <p className="mt-1 text-sm text-ink-soft">
                Try a different word or category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategoryFilter("all");
                }}
                className={buttonClass("outline", "sm", "mt-4")}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-[28px] border border-line bg-cream shadow-[0_1px_2px_rgba(241, 242, 243,0.03)]">
              {groups.map(([date, items], groupIndex) => (
                <section key={date} className={groupIndex > 0 ? "border-t border-line/70" : undefined}>
                  <header className="flex items-center justify-between gap-3 bg-paper-deep/40 px-4 py-2.5 sm:px-6">
                    <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                      {dateHeading(date, today)}
                    </h2>
                    <span className="text-xs font-semibold tabular-nums text-ink-soft">
                      {formatINR(sumPaise(items))}
                    </span>
                  </header>
                  <ul className="divide-y divide-line/60">
                    {items.map((expense) => {
                      const canModify = isAdmin || expense.userId === currentUserId;
                      const payerLabel =
                        expense.userId === currentUserId ? "you" : expense.userName;
                      return (
                        <li
                          key={expense.id}
                          className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-paper/70 sm:gap-4 sm:px-6"
                        >
                          <span
                            className="grid size-11 shrink-0 place-items-center rounded-2xl text-[19px]"
                            style={{ backgroundColor: withAlpha(expense.categoryColor, 0.16) }}
                            aria-hidden="true"
                          >
                            {expense.categoryIcon}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[15px] font-semibold text-ink">
                              {expense.description}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-ink-soft">
                              {expense.categoryName} · Paid by {payerLabel}
                              {expense.billId ? " · from a bill" : ""}
                            </p>
                            {expense.notes ? (
                              <p className="mt-1 line-clamp-1 text-xs italic text-ink-soft/80">
                                {expense.notes}
                              </p>
                            ) : null}
                          </div>
                          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                            <span className="mr-1 text-[15px] font-bold tabular-nums text-ink sm:mr-2">
                              {formatINR(expense.amountPaise)}
                            </span>
                            {canModify ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setDialog({ mode: "edit", expense })}
                                  aria-label={`Edit ${expense.description}`}
                                  title="Edit expense"
                                  className={buttonClass("ghost", "icon-sm")}
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <ActionButton
                                  action={() => deleteExpenseAction(expense.id)}
                                  confirm={{
                                    title: "Delete this expense?",
                                    message: `“${expense.description}” of ${formatINR(expense.amountPaise)} will be removed from your records. This can't be undone.`,
                                    confirmLabel: "Delete expense",
                                    tone: "danger",
                                  }}
                                  successMessage="Expense deleted."
                                  variant="ghost"
                                  size="icon-sm"
                                  className="hover:bg-rose-500/10 hover:text-rose-300"
                                  aria-label={`Delete ${expense.description}`}
                                  title="Delete expense"
                                >
                                  <Trash2 className="size-4" />
                                </ActionButton>
                              </>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </>
      )}

      {dialog ? (
        <ExpenseDialog
          key={dialog.mode === "edit" ? dialog.expense.id : "new"}
          onClose={closeDialog}
          categories={categories}
          members={members}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          defaultDate={defaultDate}
          expense={dialog.mode === "edit" ? dialog.expense : undefined}
        />
      ) : null}
    </div>
  );
}
