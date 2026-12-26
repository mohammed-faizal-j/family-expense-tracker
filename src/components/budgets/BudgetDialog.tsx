"use client";

import { useState } from "react";
import { saveBudgetAction } from "@/actions/budgets";
import { buttonClass } from "@/components/ui/button-styles";
import { FieldError, FormError, Input, Label, Select } from "@/components/ui/form";
import { Modal } from "@/components/ui/Modal";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useServerForm } from "@/components/ui/useServerForm";
import { paiseToInput, withAlpha } from "@/lib/format";
import type { Category } from "@/lib/types";

export interface BudgetEditTarget {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  amountPaise: number;
}

interface BudgetDialogProps {
  onClose: () => void;
  /** Categories that don't have a budget yet (when creating). */
  available: Category[];
  existing?: BudgetEditTarget;
}

export function BudgetDialog({ onClose, available, existing }: BudgetDialogProps) {
  const editing = Boolean(existing);
  const [categoryId, setCategoryId] = useState(existing?.categoryId ?? available[0]?.id ?? "");
  const { state, formAction, pending } = useServerForm(saveBudgetAction, {
    successMessage: editing ? "Budget updated." : "Budget set.",
    onSuccess: onClose,
  });
  const errors = state.fieldErrors ?? {};

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? "Edit budget" : "Set a budget"}
      description={
        editing
          ? `Change the monthly limit for ${existing?.categoryName}.`
          : "Pick a category and a monthly limit. It applies to every month."
      }
    >
      <form action={formAction} className="space-y-5" noValidate>
        <input type="hidden" name="categoryId" value={editing ? existing?.categoryId : categoryId} />
        <FormError message={state.error} />

        {editing && existing ? (
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-[#1a1c1f] px-4 py-3">
            <span
              className="grid size-10 place-items-center rounded-xl text-lg"
              style={{ backgroundColor: withAlpha(existing.categoryColor, 0.16) }}
              aria-hidden="true"
            >
              {existing.categoryIcon}
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">{existing.categoryName}</p>
              <p className="text-xs text-ink-soft">Category</p>
            </div>
          </div>
        ) : (
          <div>
            <Label htmlFor="budget-category">Category</Label>
            <Select
              id="budget-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              invalid={Boolean(errors.categoryId)}
            >
              {available.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.icon} {category.name}
                </option>
              ))}
            </Select>
            <FieldError message={errors.categoryId} />
          </div>
        )}

        <div>
          <Label htmlFor="budget-amount" hint="per month, in rupees">
            Monthly limit
          </Label>
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-2xl font-medium text-ink-soft"
            >
              ₹
            </span>
            <Input
              id="budget-amount"
              name="amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              defaultValue={existing ? paiseToInput(existing.amountPaise) : ""}
              invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? "budget-amount-error" : undefined}
              className="h-14 pl-10 font-display text-2xl font-semibold tabular-nums"
            />
          </div>
          <FieldError id="budget-amount-error" message={errors.amount} />
        </div>

        <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={buttonClass("outline", "md")}>
            Cancel
          </button>
          <SubmitButton pendingText="Saving…" disabled={pending || (!editing && !categoryId)}>
            {editing ? "Save budget" : "Set budget"}
          </SubmitButton>
        </div>
      </form>
    </Modal>
  );
}
