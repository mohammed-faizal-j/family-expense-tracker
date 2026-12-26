"use client";

import { useState } from "react";
import { saveExpenseAction } from "@/actions/expenses";
import { buttonClass } from "@/components/ui/button-styles";
import { FieldError, FormError, Input, Label, Select, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/Modal";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useServerForm } from "@/components/ui/useServerForm";
import { paiseToInput, withAlpha } from "@/lib/format";
import type { Category, Expense, Member } from "@/lib/types";

interface ExpenseDialogProps {
  onClose: () => void;
  categories: Category[];
  members: Pick<Member, "id" | "fullName">[];
  currentUserId: string;
  isAdmin: boolean;
  defaultDate: string;
  expense?: Expense;
}

export function ExpenseDialog({
  onClose,
  categories,
  members,
  currentUserId,
  isAdmin,
  defaultDate,
  expense,
}: ExpenseDialogProps) {
  const editing = Boolean(expense);
  const [categoryId, setCategoryId] = useState(expense?.categoryId ?? categories[0]?.id ?? "");

  const { state, formAction, pending } = useServerForm(saveExpenseAction, {
    successMessage: editing ? "Expense updated." : "Expense added.",
    onSuccess: onClose,
  });
  const errors = state.fieldErrors ?? {};
  const ownerDefault = expense?.userId ?? currentUserId;

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? "Edit expense" : "Add an expense"}
      description={
        editing ? "Update the details of this spending." : "What did the household spend on?"
      }
    >
      <form action={formAction} className="space-y-5" noValidate>
        {expense ? <input type="hidden" name="id" value={expense.id} /> : null}
        <input type="hidden" name="categoryId" value={categoryId} />
        <FormError message={state.error} />

        <div>
          <Label htmlFor="expense-amount" hint="in rupees">
            Amount
          </Label>
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-2xl font-medium text-ink-soft"
            >
              ₹
            </span>
            <Input
              id="expense-amount"
              name="amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              defaultValue={expense ? paiseToInput(expense.amountPaise) : ""}
              invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? "expense-amount-error" : undefined}
              className="h-14 pl-10 font-display text-2xl font-semibold tabular-nums"
            />
          </div>
          <FieldError id="expense-amount-error" message={errors.amount} />
        </div>

        <div>
          <Label htmlFor="expense-description">Description</Label>
          <Input
            id="expense-description"
            name="description"
            type="text"
            placeholder="e.g. Weekly groceries"
            maxLength={80}
            autoComplete="off"
            defaultValue={expense?.description ?? ""}
            invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? "expense-description-error" : undefined}
          />
          <FieldError id="expense-description-error" message={errors.description} />
        </div>

        <div>
          <Label>Category</Label>
          {categories.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line bg-paper/60 px-4 py-3 text-sm text-ink-soft">
              No categories yet — add one in Settings first.
            </p>
          ) : (
            <div
              role="radiogroup"
              aria-label="Category"
              className="grid max-h-[212px] grid-cols-2 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-3"
            >
              {categories.map((category) => {
                const selected = categoryId === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setCategoryId(category.id)}
                    className={`flex min-w-0 items-center gap-2 rounded-2xl border px-2.5 py-2 text-left text-[13px] font-semibold transition ${
                      selected
                        ? "border-forest bg-forest/[0.06] text-ink shadow-[inset_0_0_0_1px_var(--color-forest)]"
                        : "border-line bg-[#17171a] text-ink-soft hover:border-forest/25 hover:bg-paper-deep/40"
                    }`}
                  >
                    <span
                      className="grid size-7 shrink-0 place-items-center rounded-lg text-base"
                      style={{ backgroundColor: withAlpha(category.color, 0.16) }}
                      aria-hidden="true"
                    >
                      {category.icon}
                    </span>
                    <span className="truncate">{category.name}</span>
                  </button>
                );
              })}
            </div>
          )}
          <FieldError message={errors.categoryId} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="expense-date">Date</Label>
            <Input
              id="expense-date"
              name="spentOn"
              type="date"
              defaultValue={expense?.spentOn ?? defaultDate}
              invalid={Boolean(errors.spentOn)}
              aria-describedby={errors.spentOn ? "expense-date-error" : undefined}
            />
            <FieldError id="expense-date-error" message={errors.spentOn} />
          </div>
          <div>
            {isAdmin ? (
              <>
                <Label htmlFor="expense-owner">Paid by</Label>
                <Select
                  id="expense-owner"
                  name="userId"
                  defaultValue={ownerDefault}
                  invalid={Boolean(errors.userId)}
                >
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.fullName}
                      {member.id === currentUserId ? " (you)" : ""}
                    </option>
                  ))}
                </Select>
                <FieldError message={errors.userId} />
              </>
            ) : (
              <>
                <Label htmlFor="expense-owner-you">Paid by</Label>
                <div
                  id="expense-owner-you"
                  className="flex h-12 items-center rounded-2xl border border-line bg-paper-deep/40 px-4 text-[15px] text-ink-soft"
                >
                  You
                </div>
                <input type="hidden" name="userId" value={currentUserId} />
              </>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="expense-notes" hint="optional">
            Notes
          </Label>
          <Textarea
            id="expense-notes"
            name="notes"
            rows={2}
            placeholder="Anything worth remembering…"
            maxLength={500}
            defaultValue={expense?.notes ?? ""}
            invalid={Boolean(errors.notes)}
            className="min-h-[76px]"
          />
          <FieldError message={errors.notes} />
        </div>

        <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={buttonClass("outline", "md")}>
            Cancel
          </button>
          <SubmitButton pendingText="Saving…" disabled={pending || categories.length === 0}>
            {editing ? "Save changes" : "Add expense"}
          </SubmitButton>
        </div>
      </form>
    </Modal>
  );
}
