"use client";

import { Home, LogIn } from "lucide-react";
import { createHouseholdAction, joinHouseholdAction } from "@/actions/auth";
import { FieldError, FormError, Input, Label } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useServerForm } from "@/components/ui/useServerForm";

/** Creates a brand-new household where the current user becomes admin. */
export function CreateHouseholdForm() {
  const { state, formAction, pending } = useServerForm(createHouseholdAction);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormError message={state.error} />
      <div>
        <Label htmlFor="household-name">Household name</Label>
        <Input
          id="household-name"
          name="name"
          type="text"
          autoComplete="off"
          maxLength={60}
          placeholder="e.g. Sharma Family"
          defaultValue=""
          invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "household-name-error" : undefined}
        />
        <FieldError id="household-name-error" message={errors.name} />
      </div>
      <SubmitButton pendingText="Creating household…" disabled={pending} className="w-full">
        <Home className="size-4" aria-hidden="true" />
        Create household
      </SubmitButton>
    </form>
  );
}

/** Joins an existing household using its invite code. */
export function JoinHouseholdForm() {
  const { state, formAction, pending } = useServerForm(joinHouseholdAction);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormError message={state.error} />
      <div>
        <Label htmlFor="invite-code" hint="8 characters">
          Invite code
        </Label>
        <Input
          id="invite-code"
          name="code"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={16}
          placeholder="e.g. K7M2PQXR"
          defaultValue=""
          invalid={Boolean(errors.code)}
          aria-describedby={errors.code ? "invite-code-error" : undefined}
          className="font-semibold uppercase tracking-[0.18em] placeholder:font-normal placeholder:normal-case placeholder:tracking-normal"
        />
        <FieldError id="invite-code-error" message={errors.code} />
      </div>
      <SubmitButton
        pendingText="Joining household…"
        disabled={pending}
        variant="outline"
        className="w-full"
      >
        <LogIn className="size-4" aria-hidden="true" />
        Join household
      </SubmitButton>
    </form>
  );
}
