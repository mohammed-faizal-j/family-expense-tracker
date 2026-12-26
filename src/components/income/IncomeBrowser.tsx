"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { HandCoins, Landmark, Pencil, Plus, Search, Trash2, Wallet, X } from "lucide-react";
import { deleteIncomeAction } from "@/actions/income";
import { ActionButton } from "@/components/ui/ActionButton";
import { buttonClass } from "@/components/ui/button-styles";
import { Input } from "@/components/ui/form";
import { sumPaise } from "@/lib/finance";
import { formatDay } from "@/lib/dates";
import { formatINR } from "@/lib/format";
import type { Income, Member } from "@/lib/types";
import { IncomeDialog } from "./IncomeDialog";

type DialogState = { mode: "new" } | { mode: "edit"; income: Income } | null;

interface IncomeBrowserProps {
  month: string;
  monthName: string;
  defaultDate: string;
  autoOpenNew: boolean;
  incomes: Income[];
  members: Pick<Member, "id" | "fullName">[];
  currentUserId: string;
  isAdmin: boolean;
}

function topSource(incomes: Income[]): { source: string; totalPaise: number; share: number } | null {
  if (incomes.length === 0) return null;
  const totals = new Map<string, number>();
  let grand = 0;
  for (const income of incomes) {
    totals.set(income.source, (totals.get(income.source) ?? 0) + income.amountPaise);
    grand += income.amountPaise;
  }
  let best = "";
  let bestTotal = 0;
  for (const [source, value] of totals) {
    if (value > bestTotal) {
      best = source;
      bestTotal = value;
    }
  }
  return { source: best, totalPaise: bestTotal, share: grand > 0 ? bestTotal / grand : 0 };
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
  tint: "forest" | "saffron" | "neutral";
}) {
  const tints = {
    forest: "bg-forest/[0.08] text-forest",
    saffron: "bg-[#24262a] text-[#d7dae0]",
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

export function IncomeBrowser({
  month,
  monthName,
  defaultDate,
  autoOpenNew,
  incomes,
  members,
  currentUserId,
  isAdmin,
}: IncomeBrowserProps) {
  const router = useRouter();
  // Pages remount this component with a "new" key when the URL carries ?new=1.
  const [dialog, setDialog] = useState<DialogState>(() =>
    autoOpenNew ? { mode: "new" } : null,
  );
  const [query, setQuery] = useState("");

  // Close the dialog, and if it was opened from ?new=1, clean the URL. The page
  // then remounts us with the "browse" key, which resets the state cleanly.
  const closeDialog = () => {
    setDialog(null);
    if (autoOpenNew) router.replace(`/income?month=${month}`, { scroll: false });
  };

  const total = useMemo(() => sumPaise(incomes), [incomes]);
  const average = incomes.length > 0 ? Math.round(total / incomes.length) : 0;
  const bestSource = useMemo(() => topSource(incomes), [incomes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return incomes;
    return incomes.filter((income) =>
      `${income.source} ${income.userName} ${income.notes ?? ""}`.toLowerCase().includes(q),
    );
  }, [incomes, query]);

  return (
    <div className="space-y-5">
      <div className="stagger-in grid gap-3 sm:grid-cols-3">
        <StatTile
          icon={<HandCoins className="size-[19px]" />}
          label="Received this month"
          value={formatINR(total)}
          sub={`${incomes.length} ${incomes.length === 1 ? "entry" : "entries"} recorded`}
          tint="forest"
        />
        <StatTile
          icon={<Wallet className="size-[19px]" />}
          label="Average per entry"
          value={incomes.length > 0 ? formatINR(average) : "—"}
          sub={incomes.length > 0 ? "Across all income sources" : "Nothing recorded yet"}
          tint="saffron"
        />
        <StatTile
          icon={<Landmark className="size-[19px]" />}
          label="Top source"
          value={bestSource ? bestSource.source : "—"}
          sub={
            bestSource
              ? `${formatINR(bestSource.totalPaise)} · ${Math.round(bestSource.share * 100)}% of income`
              : "Add income to see"
          }
          tint="neutral"
        />
      </div>

      {incomes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-line bg-cream/70 px-6 py-14 text-center">
          <span className="grid size-16 place-items-center rounded-3xl bg-forest/[0.08] text-forest">
            <HandCoins className="size-7" />
          </span>
          <h2 className="mt-4 font-display text-[26px] font-semibold text-ink">
            No income in {monthName}
          </h2>
          <p className="mt-1.5 max-w-sm text-sm leading-6 text-ink-soft">
            Add salaries, rent, freelance work or any other money the household received.
          </p>
          <button
            type="button"
            onClick={() => setDialog({ mode: "new" })}
            className={buttonClass("primary", "md", "mt-5")}
          >
            <Plus className="size-4" /> Add first income
          </button>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/70"
              aria-hidden="true"
            />
            <Input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search source, member or notes…"
              aria-label="Search income"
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

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-line bg-cream/70 px-6 py-12 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-paper-deep text-ink-soft">
                <Search className="size-5" />
              </span>
              <p className="mt-3 font-display text-xl font-semibold text-ink">
                No income matches “{query.trim()}”
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className={buttonClass("outline", "sm", "mt-4")}
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-[28px] border border-line bg-cream shadow-[0_1px_2px_rgba(241, 242, 243,0.03)]">
              <ul className="divide-y divide-line/60">
                {filtered.map((income) => {
                  const canModify = isAdmin || income.userId === currentUserId;
                  const receiver = income.userId === currentUserId ? "you" : income.userName;
                  return (
                    <li
                      key={income.id}
                      className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-paper/70 sm:gap-4 sm:px-6"
                    >
                      <span
                        className="grid size-11 shrink-0 place-items-center rounded-2xl bg-forest/[0.08] text-forest"
                        aria-hidden="true"
                      >
                        <HandCoins className="size-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-semibold text-ink">
                          {income.source}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ink-soft">
                          Received by {receiver} · {formatDay(income.receivedOn)}
                        </p>
                        {income.notes ? (
                          <p className="mt-1 line-clamp-1 text-xs italic text-ink-soft/80">
                            {income.notes}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                        <span className="mr-1 text-[15px] font-bold tabular-nums text-forest sm:mr-2">
                          +{formatINR(income.amountPaise)}
                        </span>
                        {canModify ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setDialog({ mode: "edit", income })}
                              aria-label={`Edit ${income.source}`}
                              title="Edit income"
                              className={buttonClass("ghost", "icon-sm")}
                            >
                              <Pencil className="size-4" />
                            </button>
                            <ActionButton
                              action={() => deleteIncomeAction(income.id)}
                              confirm={{
                                title: "Delete this income entry?",
                                message: `“${income.source}” of ${formatINR(income.amountPaise)} will be removed from your records. This can't be undone.`,
                                confirmLabel: "Delete income",
                                tone: "danger",
                              }}
                              successMessage="Income entry deleted."
                              variant="ghost"
                              size="icon-sm"
                              className="hover:bg-rose-500/10 hover:text-rose-300"
                              aria-label={`Delete ${income.source}`}
                              title="Delete income"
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
            </div>
          )}
        </>
      )}

      {dialog ? (
        <IncomeDialog
          key={dialog.mode === "edit" ? dialog.income.id : "new"}
          onClose={closeDialog}
          members={members}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          defaultDate={defaultDate}
          income={dialog.mode === "edit" ? dialog.income : undefined}
        />
      ) : null}
    </div>
  );
}
