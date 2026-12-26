"use client";

import { useState } from "react";
import { saveBillAction } from "@/actions/bills";
import { buttonClass } from "@/components/ui/button-styles";
import { FieldError, FormError, Input, Label, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/Modal";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useServerForm } from "@/components/ui/useServerForm";
import { paiseToInput, withAlpha } from "@/lib/format";
import type { Bill, Category } from "@/lib/types";

interface BillDialogProps {
  onClose: () => void;
  categories: Category[];
  bill?: Bill;
}

export function BillDialog({ onClose, categories, bill }: BillDialogProps) {
  const editing = Boolean(bill);
  const [categoryId, setCategoryId] = useState(bill?.categoryId ?? categories[0]?.id ?? "");
  const { state, formAction, pending } = useServerForm(saveBillAction, {
    successMessage: editing ? "Bill updated." : "Bill added.",
    onSuccess: onClose,
  });
  const errors = state.fieldErrors ?? {};

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? "Edit bill" : "Add a recurring bill"}
      description="Bills repeat every month. Marking one paid records it as an expense automatically."
    >
      <form action={formAction} className="space-y-5" noValidate>
        {bill ? <input type="hidden" name="id" value={bill.id} /> : null}
        <input type="hidden" name="categoryId" value={categoryId} />
        <FormError message={state.error} />

        <div>
          <Label htmlFor="bill-name">Bill name</Label>
          <Input
            id="bill-name"
            name="name"
            type="text"
            placeholder="e.g. House rent, Electricity bill"
            maxLength={60}
            autoComplete="off"
            defaultValue={bill?.name ?? ""}
            invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "bill-name-error" : undefined}
          />
          <FieldError id="bill-name-error" message={errors.name} />
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
          <div>
            <Label htmlFor="bill-amount" hint="in rupees">
              Monthly amount
            </Label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-xl font-medium text-ink-soft"
              >
                ₹
              </span>
              <Input
                id="bill-amount"
                name="amount"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                defaultValue={bill ? paiseToInput(bill.amountPaise) : ""}
                invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? "bill-amount-error" : undefined}
                className="h-12 pl-9 text-lg font-semibold tabular-nums"
              />
            </div>
            <FieldError id="bill-amount-error" message={errors.amount} />
          </div>
          <div>
            <Label htmlFor="bill-due-day">Due day</Label>
            <Input
              id="bill-due-day"
              name="dueDay"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              placeholder="1–31"
              maxLength={2}
              defaultValue={bill ? String(bill.dueDay) : ""}
              invalid={Boolean(errors.dueDay)}
              aria-describedby={errors.dueDay ? "bill-due-day-error" : undefined}
              className="tabular-nums"
            />
            <FieldError id="bill-due-day-error" message={errors.dueDay} />
          </div>
        </div>
        <p className="-mt-2 text-xs leading-5 text-ink-soft">
          Due day is the date each month. For shorter months we use the last day.
        </p>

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
              className="grid max-h-[190px] grid-cols-2 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-3"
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

        <div>
          <Label htmlFor="bill-notes" hint="optional">
            Notes
          </Label>
          <Textarea
            id="bill-notes"
            name="notes"
            rows={2}
            placeholder="e.g. Paid to the landlord by UPI"
            maxLength={500}
            defaultValue={bill?.notes ?? ""}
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
            {editing ? "Save changes" : "Add bill"}
          </SubmitButton>
        </div>
      </form>
    </Modal>
  );
}
