"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  Check,
  CircleCheck,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Wallet,
} from "lucide-react";
import { deleteBillAction, markBillPaidAction, undoBillPaidAction } from "@/actions/bills";
import { ActionButton } from "@/components/ui/ActionButton";
import { buttonClass } from "@/components/ui/button-styles";
import { addMonths, dueDateFor, formatDay, formatDayLong, ordinal } from "@/lib/dates";
import { billStatus, dueLabel, sumPaise, type BillState } from "@/lib/finance";
import { formatINR, withAlpha } from "@/lib/format";
import type { Bill, Category } from "@/lib/types";
import { BillDialog } from "./BillDialog";

type DialogState = { mode: "new" } | { mode: "edit"; bill: Bill } | null;

interface BillsBoardProps {
  bills: Bill[];
  categories: Category[];
  month: string;
  monthName: string;
  today: string;
  currentUserId: string;
  isAdmin: boolean;
  autoOpenNew: boolean;
}

const STATE_ORDER: Record<BillState, number> = {
  overdue: 0,
  "due-soon": 1,
  upcoming: 2,
  paid: 3,
};

const PILL: Record<BillState, string> = {
  paid: "bg-[#13231d] text-[#7bd8ad]",
  overdue: "bg-rose-500/10 text-rose-300",
  "due-soon": "bg-[#282b30] text-[#d4d7dd]",
  upcoming: "bg-paper-deep text-ink-soft",
};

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

export function BillsBoard({
  bills,
  categories,
  month,
  monthName,
  today,
  currentUserId,
  isAdmin,
  autoOpenNew,
}: BillsBoardProps) {
  const router = useRouter();
  // The page remounts this component with a "new" key when the URL carries ?new=1.
  const [dialog, setDialog] = useState<DialogState>(() =>
    autoOpenNew ? { mode: "new" } : null,
  );

  // Close the dialog, and if it was opened from ?new=1, clean the URL. The page
  // then remounts us with the "browse" key, which resets the state cleanly.
  const closeDialog = () => {
    setDialog(null);
    if (autoOpenNew) router.replace("/bills", { scroll: false });
  };

  const rows = useMemo(
    () =>
      bills
        .map((bill) => ({ bill, status: billStatus(bill, month, today) }))
        .sort(
          (a, b) =>
            STATE_ORDER[a.status.state] - STATE_ORDER[b.status.state] ||
            a.bill.dueDay - b.bill.dueDay ||
            a.bill.name.localeCompare(b.bill.name),
        ),
    [bills, month, today],
  );

  const totalMonthly = sumPaise(bills);
  const paidRows = rows.filter((row) => row.status.paid);
  const pendingRows = rows.filter((row) => !row.status.paid);
  const paidTotal = sumPaise(paidRows.map((row) => row.bill));
  const pendingTotal = sumPaise(pendingRows.map((row) => row.bill));
  const overdueCount = pendingRows.filter((row) => row.status.state === "overdue").length;

  return (
    <div className="space-y-5">
      <div className="stagger-in grid gap-3 sm:grid-cols-3">
        <StatTile
          icon={<CalendarClock className="size-[19px]" />}
          label="Monthly bills"
          value={formatINR(totalMonthly)}
          sub={`${bills.length} recurring ${bills.length === 1 ? "bill" : "bills"} in total`}
          tint="neutral"
        />
        <StatTile
          icon={<CircleCheck className="size-[19px]" />}
          label={`Paid in ${monthName}`}
          value={formatINR(paidTotal)}
          sub={`${paidRows.length} of ${bills.length} marked paid`}
          tint="forest"
        />
        <StatTile
          icon={<Wallet className="size-[19px]" />}
          label="Still to pay"
          value={formatINR(pendingTotal)}
          sub={
            overdueCount > 0
              ? `${overdueCount} overdue · ${pendingRows.length} unpaid`
              : `${pendingRows.length} upcoming this month`
          }
          tint="saffron"
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
          Recurring bills
        </h2>
        <button
          type="button"
          onClick={() => setDialog({ mode: "new" })}
          className={buttonClass("primary", "sm")}
        >
          <Plus className="size-4" /> Add bill
        </button>
      </div>

      {bills.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-line bg-cream/70 px-6 py-14 text-center">
          <span className="grid size-16 place-items-center rounded-3xl bg-[#24262a] text-[#d7dae0]">
            <CalendarClock className="size-7" />
          </span>
          <h2 className="mt-4 font-display text-[26px] font-semibold text-ink">
            No recurring bills yet
          </h2>
          <p className="mt-1.5 max-w-sm text-sm leading-6 text-ink-soft">
            Add rent, electricity, internet, mobile recharges or subscriptions. We&apos;ll show
            what&apos;s due and mark it paid in one tap.
          </p>
          <button
            type="button"
            onClick={() => setDialog({ mode: "new" })}
            className={buttonClass("primary", "md", "mt-5")}
          >
            <Plus className="size-4" /> Add your first bill
          </button>
        </div>
      ) : (
        <ul className="overflow-hidden rounded-[28px] border border-line bg-cream shadow-[0_1px_2px_rgba(241, 242, 243,0.03)]">
          {rows.map(({ bill, status }, index) => {
            const label = dueLabel(status);
            const canUndo = isAdmin || bill.lastPaidBy === currentUserId;
            const payer = bill.lastPaidBy === currentUserId ? "you" : (bill.lastPaidByName ?? "a member");
            const nextDue = dueDateFor(addMonths(month, 1), bill.dueDay);
            return (
              <li
                key={bill.id}
                className={`flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-paper/60 sm:px-6 lg:flex-row lg:items-center lg:gap-4 ${
                  index > 0 ? "border-t border-line/70" : ""
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  <span
                    className="grid size-11 shrink-0 place-items-center rounded-2xl text-[19px]"
                    style={{ backgroundColor: withAlpha(bill.categoryColor, 0.16) }}
                    aria-hidden="true"
                  >
                    {bill.categoryIcon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-[15px] font-semibold text-ink">{bill.name}</p>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${PILL[status.state]}`}
                      >
                        {status.paid ? <Check className="size-3" aria-hidden="true" /> : null}
                        {label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-ink-soft">
                      {bill.categoryName} ·{" "}
                      {status.paid
                        ? `Paid by ${payer} · Next due ${formatDay(nextDue)}`
                        : `Due ${formatDayLong(status.dueDate)} (${ordinal(bill.dueDay)} of each month)`}
                    </p>
                    {bill.notes ? (
                      <p className="mt-0.5 line-clamp-1 text-xs italic text-ink-soft/80">
                        {bill.notes}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pl-[58px] lg:w-auto lg:flex-nowrap lg:justify-end lg:pl-0">
                  <span className="mr-1 text-[15px] font-bold tabular-nums text-ink lg:mr-2">
                    {formatINR(bill.amountPaise)}
                  </span>
                  {status.paid ? (
                    canUndo ? (
                      <ActionButton
                        action={() => undoBillPaidAction(bill.id, month)}
                        confirm={{
                          title: "Undo this bill payment?",
                          message: `This removes the ${formatINR(bill.amountPaise)} expense recorded for “${bill.name}” in ${monthName} and marks the bill unpaid again.`,
                          confirmLabel: "Undo payment",
                          tone: "danger",
                        }}
                        successMessage={`${bill.name} marked unpaid.`}
                        variant="outline"
                        size="sm"
                      >
                        <RotateCcw className="size-3.5" /> Undo
                      </ActionButton>
                    ) : (
                      <span className="rounded-xl border border-line bg-[#1a1c1f] px-3 py-2 text-xs font-semibold text-ink-soft">
                        Paid by {payer}
                      </span>
                    )
                  ) : (
                    <ActionButton
                      action={() => markBillPaidAction(bill.id, month)}
                      confirm={{
                        title: `Mark ${bill.name} as paid?`,
                        message: `This records ${formatINR(bill.amountPaise)} as a ${bill.categoryName} expense dated ${formatDay(status.dueDate)} and marks the bill paid for ${monthName}.`,
                        confirmLabel: "Mark as paid",
                      }}
                      successMessage={`${bill.name} marked paid.`}
                      variant="primary"
                      size="sm"
                    >
                      <Check className="size-4" /> Mark paid
                    </ActionButton>
                  )}
                  <button
                    type="button"
                    onClick={() => setDialog({ mode: "edit", bill })}
                    aria-label={`Edit ${bill.name}`}
                    title="Edit bill"
                    className={buttonClass("ghost", "icon-sm")}
                  >
                    <Pencil className="size-4" />
                  </button>
                  <ActionButton
                    action={() => deleteBillAction(bill.id)}
                    confirm={{
                      title: "Delete this recurring bill?",
                      message: `“${bill.name}” will stop appearing here. Expenses already recorded from it stay in your history as normal expenses.`,
                      confirmLabel: "Delete bill",
                      tone: "danger",
                    }}
                    successMessage="Bill deleted."
                    variant="ghost"
                    size="icon-sm"
                    className="hover:bg-rose-500/10 hover:text-rose-300"
                    aria-label={`Delete ${bill.name}`}
                    title="Delete bill"
                  >
                    <Trash2 className="size-4" />
                  </ActionButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {dialog ? (
        <BillDialog
          key={dialog.mode === "edit" ? dialog.bill.id : "new"}
          onClose={closeDialog}
          categories={categories}
          bill={dialog.mode === "edit" ? dialog.bill : undefined}
        />
      ) : null}
    </div>
  );
}
