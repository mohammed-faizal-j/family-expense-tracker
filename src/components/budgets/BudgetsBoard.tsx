"use client";

import { useState } from "react";
import { Pencil, PiggyBank, Plus, Trash2, TriangleAlert } from "lucide-react";
import { deleteBudgetAction } from "@/actions/budgets";
import { ActionButton } from "@/components/ui/ActionButton";
import { buttonClass } from "@/components/ui/button-styles";
import type { BudgetRow } from "@/lib/finance";
import { budgetTotals } from "@/lib/finance";
import { formatINR, withAlpha } from "@/lib/format";
import { BudgetDialog, type BudgetEditTarget } from "./BudgetDialog";

type DialogState = { mode: "set" } | { mode: "edit"; target: BudgetEditTarget } | null;

interface BudgetsBoardProps {
  rows: BudgetRow[];
  monthName: string;
}

const STATE_PILL: Record<BudgetRow["state"], string> = {
  over: "bg-rose-500/10 text-rose-300",
  near: "bg-[#282b30] text-[#d4d7dd]",
  ok: "bg-[#13231d] text-[#7bd8ad]",
  none: "",
};

const STATE_LABEL: Record<BudgetRow["state"], string> = {
  over: "Over budget",
  near: "Nearly there",
  ok: "On track",
  none: "",
};

const STATE_COLOR: Record<BudgetRow["state"], string> = {
  over: "#e11d48",
  near: "#c3c7ce",
  ok: "#d2d5da",
  none: "#3a3d42",
};

export function BudgetsBoard({ rows, monthName }: BudgetsBoardProps) {
  const [dialog, setDialog] = useState<DialogState>(null);
  const totals = budgetTotals(rows);
  const allSpent = rows.reduce((sum, row) => sum + row.spentPaise, 0);
  const budgetedCount = rows.filter((row) => row.budgetId !== null).length;
  const unbudgeted = rows.filter((row) => row.budgetId === null);
  const hasBudgets = totals.limitPaise > 0;
  const overBudget = totals.remainingPaise < 0;
  const totalColor =
    totals.pct > 100 ? "#e11d48" : totals.pct >= 85 ? "#c3c7ce" : "#d2d5da";

  return (
    <div className="space-y-6">
      {/* ------------------------------------------------------------ summary */}
      <section className="relative overflow-hidden rounded-[28px] border border-line bg-cream p-5 shadow-[0_1px_2px_rgba(241, 242, 243,0.03)] sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[#c3c7ce]/10 blur-2xl"
        />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-[24px] font-semibold tracking-tight text-ink">
              Monthly budget · {monthName}
            </h2>
            <span className="rounded-full border border-line bg-[#1a1c1f] px-3 py-1 text-xs font-semibold text-ink-soft">
              {budgetedCount} of {rows.length} categories budgeted
            </span>
          </div>

          {hasBudgets ? (
            <>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                    Budgeted
                  </p>
                  <p className="mt-1 font-display text-[30px] font-semibold leading-none tabular-nums text-ink sm:text-[34px]">
                    {formatINR(totals.limitPaise)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                    Spent in budgeted categories
                  </p>
                  <p className="mt-1 font-display text-[30px] font-semibold leading-none tabular-nums text-ink sm:text-[34px]">
                    {formatINR(totals.spentPaise)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                    {overBudget ? "Over budget by" : "Remaining"}
                  </p>
                  <p
                    className={`mt-1 font-display text-[30px] font-semibold leading-none tabular-nums sm:text-[34px] ${
                      overBudget ? "text-rose-400" : "text-forest"
                    }`}
                  >
                    {formatINR(Math.abs(totals.remainingPaise))}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <div className="h-3 overflow-hidden rounded-full bg-paper-deep">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(Math.max(totals.pct, 0), 100)}%`,
                      backgroundColor: totalColor,
                    }}
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-soft">
                  <span>{totals.pct}% of the budget used this month</span>
                  {overBudget ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-rose-400">
                      <TriangleAlert className="size-3.5" /> You&apos;ve crossed the overall budget
                    </span>
                  ) : (
                    <span>
                      {allSpent > totals.spentPaise
                        ? `${formatINR(allSpent - totals.spentPaise)} spent in unbudgeted categories`
                        : "Keep tracking to stay on target"}
                    </span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#24262a] text-[#d7dae0]">
                  <PiggyBank className="size-5" />
                </span>
                <div>
                  <p className="font-semibold text-ink">No budgets set yet</p>
                  <p className="mt-0.5 max-w-md text-sm leading-6 text-ink-soft">
                    You&apos;ve spent {formatINR(allSpent)} across all categories in {monthName}.
                    Set a monthly limit below and we&apos;ll track it for you every month.
                  </p>
                </div>
              </div>
              {unbudgeted.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setDialog({ mode: "set" })}
                  className={buttonClass("primary", "md")}
                >
                  <Plus className="size-4" /> Set first budget
                </button>
              ) : null}
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------- category grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((row) => {
          const budgeted = row.budgetId !== null && row.limitPaise !== null;
          const over = row.remainingPaise !== null && row.remainingPaise < 0;
          return (
            <article
              key={row.category.id}
              className="flex flex-col rounded-[26px] border border-line bg-cream p-4 shadow-[0_1px_2px_rgba(241, 242, 243,0.03)] sm:p-5"
            >
              <div className="flex items-start gap-3">
                <span
                  className="grid size-11 shrink-0 place-items-center rounded-2xl text-[19px]"
                  style={{ backgroundColor: withAlpha(row.category.color, 0.16) }}
                  aria-hidden="true"
                >
                  {row.category.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-ink">
                    {row.category.name}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {budgeted
                      ? `Budget ${formatINR(row.limitPaise ?? 0)} / month`
                      : "No budget set"}
                  </p>
                </div>
                {budgeted && row.state !== "none" ? (
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${STATE_PILL[row.state]}`}
                  >
                    {STATE_LABEL[row.state]}
                  </span>
                ) : null}
              </div>

              {budgeted ? (
                <>
                  <div className="mt-4">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-ink-soft">
                      <span>Spent {formatINR(row.spentPaise)}</span>
                      <span className="tabular-nums">{row.pct}%</span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-paper-deep">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${Math.min(Math.max(row.pct, 0), 100)}%`,
                          backgroundColor: STATE_COLOR[row.state],
                        }}
                      />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <p
                      className={`text-xs font-semibold ${
                        over ? "text-rose-400" : "text-ink-soft"
                      }`}
                    >
                      {over
                        ? `Over by ${formatINR(Math.abs(row.remainingPaise ?? 0))}`
                        : `${formatINR(row.remainingPaise ?? 0)} left`}
                    </p>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setDialog({
                            mode: "edit",
                            target: {
                              categoryId: row.category.id,
                              categoryName: row.category.name,
                              categoryIcon: row.category.icon,
                              categoryColor: row.category.color,
                              amountPaise: row.limitPaise ?? 0,
                            },
                          })
                        }
                        aria-label={`Edit budget for ${row.category.name}`}
                        title="Edit budget"
                        className={buttonClass("ghost", "icon-sm")}
                      >
                        <Pencil className="size-4" />
                      </button>
                      <ActionButton
                        action={() => deleteBudgetAction(row.budgetId ?? "")}
                        confirm={{
                          title: "Remove this budget?",
                          message: `The monthly limit for ${row.category.name} will be removed. Your expenses stay exactly as they are.`,
                          confirmLabel: "Remove budget",
                          tone: "danger",
                        }}
                        successMessage={`Budget for ${row.category.name} removed.`}
                        variant="ghost"
                        size="icon-sm"
                        className="hover:bg-rose-500/10 hover:text-rose-300"
                        aria-label={`Remove budget for ${row.category.name}`}
                        title="Remove budget"
                      >
                        <Trash2 className="size-4" />
                      </ActionButton>
                    </div>
                  </div>
                </>
              ) : (
                <div className="mt-4 flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-ink-soft">
                    Spent {formatINR(row.spentPaise)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setDialog({ mode: "set" })}
                    className={buttonClass("outline", "sm", "h-8 px-3 text-xs")}
                  >
                    <Plus className="size-3.5" /> Set budget
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {dialog ? (
        <BudgetDialog
          key={dialog.mode === "edit" ? dialog.target.categoryId : "set"}
          onClose={() => setDialog(null)}
          available={unbudgeted.map((row) => row.category)}
          existing={dialog.mode === "edit" ? dialog.target : undefined}
        />
      ) : null}
    </div>
  );
}
