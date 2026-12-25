"use client";

import { saveIncomeAction } from "@/actions/income";
import { buttonClass } from "@/components/ui/button-styles";
import { FieldError, FormError, Input, Label, Select, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/Modal";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useServerForm } from "@/components/ui/useServerForm";
import { paiseToInput } from "@/lib/format";
import type { Income, Member } from "@/lib/types";

interface IncomeDialogProps {
  onClose: () => void;
  members: Pick<Member, "id" | "fullName">[];
  currentUserId: string;
  isAdmin: boolean;
  defaultDate: string;
  income?: Income;
}

export function IncomeDialog({
  onClose,
  members,
  currentUserId,
  isAdmin,
  defaultDate,
  income,
}: IncomeDialogProps) {
  const editing = Boolean(income);
  const { state, formAction, pending } = useServerForm(saveIncomeAction, {
    successMessage: editing ? "Income updated." : "Income added.",
    onSuccess: onClose,
  });
  const errors = state.fieldErrors ?? {};
  const ownerDefault = income?.userId ?? currentUserId;

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? "Edit income" : "Add income"}
      description={
        editing ? "Update this income entry." : "Record money that came into the household."
      }
    >
      <form action={formAction} className="space-y-5" noValidate>
        {income ? <input type="hidden" name="id" value={income.id} /> : null}
        <FormError message={state.error} />

        <div>
          <Label htmlFor="income-amount" hint="in rupees">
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
              id="income-amount"
              name="amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              defaultValue={income ? paiseToInput(income.amountPaise) : ""}
              invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? "income-amount-error" : undefined}
              className="h-14 pl-10 font-display text-2xl font-semibold tabular-nums"
            />
          </div>
          <FieldError id="income-amount-error" message={errors.amount} />
        </div>

        <div>
          <Label htmlFor="income-source">Source</Label>
          <Input
            id="income-source"
            name="source"
            type="text"
            placeholder="e.g. Monthly salary, Tuition fees, Rent from shop"
            maxLength={80}
            autoComplete="off"
            defaultValue={income?.source ?? ""}
            invalid={Boolean(errors.source)}
            aria-describedby={errors.source ? "income-source-error" : undefined}
          />
          <FieldError id="income-source-error" message={errors.source} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="income-date">Received on</Label>
            <Input
              id="income-date"
              name="receivedOn"
              type="date"
              defaultValue={income?.receivedOn ?? defaultDate}
              invalid={Boolean(errors.receivedOn)}
              aria-describedby={errors.receivedOn ? "income-date-error" : undefined}
            />
            <FieldError id="income-date-error" message={errors.receivedOn} />
          </div>
          <div>
            {isAdmin ? (
              <>
                <Label htmlFor="income-owner">Received by</Label>
                <Select
                  id="income-owner"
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
                <Label htmlFor="income-owner-you">Received by</Label>
                <div
                  id="income-owner-you"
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
          <Label htmlFor="income-notes" hint="optional">
            Notes
          </Label>
          <Textarea
            id="income-notes"
            name="notes"
            rows={2}
            placeholder="Anything worth remembering…"
            maxLength={500}
            defaultValue={income?.notes ?? ""}
            invalid={Boolean(errors.notes)}
            className="min-h-[76px]"
          />
          <FieldError message={errors.notes} />
        </div>

        <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={buttonClass("outline", "md")}>
            Cancel
          </button>
          <SubmitButton pendingText="Saving…" disabled={pending}>
            {editing ? "Save changes" : "Add income"}
          </SubmitButton>
        </div>
      </form>
    </Modal>
  );
}
