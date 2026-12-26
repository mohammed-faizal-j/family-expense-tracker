"use client";

import { Crown, Trash2, Users } from "lucide-react";
import {
  removeMemberAction,
  setMemberRoleAction,
  updateHouseholdNameAction,
  updateProfileAction,
} from "@/actions/household";
import { ActionButton } from "@/components/ui/ActionButton";
import { FieldError, FormError, Input, Label } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useServerForm } from "@/components/ui/useServerForm";
import { avatarTone, initials } from "@/lib/format";
import type { Member } from "@/lib/types";

/** Inline form to change the signed-in user's display name. */
export function ProfileForm({ fullName }: { fullName: string }) {
  const { state, formAction, pending } = useServerForm(updateProfileAction, {
    successMessage: "Profile updated.",
  });
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-3" noValidate>
      {state.error ? <FormError message={state.error} /> : null}
      <div>
        <Label htmlFor="profile-full-name">Display name</Label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Input
            id="profile-full-name"
            name="fullName"
            type="text"
            maxLength={80}
            autoComplete="name"
            defaultValue={fullName}
            invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "profile-full-name-error" : undefined}
            className="sm:flex-1"
          />
          <SubmitButton pendingText="Saving…" disabled={pending} className="sm:w-auto">
            Save name
          </SubmitButton>
        </div>
        <FieldError id="profile-full-name-error" message={errors.fullName} />
      </div>
      <p className="text-xs leading-5 text-ink-soft">
        This is how you appear to the rest of the household on expenses and income.
      </p>
    </form>
  );
}

/** Admin-only form to rename the household. */
export function HouseholdNameForm({ name }: { name: string }) {
  const { state, formAction, pending } = useServerForm(updateHouseholdNameAction, {
    successMessage: "Household renamed.",
  });
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-3" noValidate>
      {state.error ? <FormError message={state.error} /> : null}
      <div>
        <Label htmlFor="household-name">Household name</Label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Input
            id="household-name"
            name="name"
            type="text"
            maxLength={60}
            autoComplete="off"
            defaultValue={name}
            invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "household-name-error" : undefined}
            className="sm:flex-1"
          />
          <SubmitButton pendingText="Saving…" disabled={pending} className="sm:w-auto">
            Save name
          </SubmitButton>
        </div>
        <FieldError id="household-name-error" message={errors.name} />
      </div>
    </form>
  );
}

interface MembersListProps {
  members: Member[];
  currentUserId: string;
  isAdmin: boolean;
  householdName: string;
}

/** Roster of household members with admin-only role + remove controls. */
export function MembersList({ members, currentUserId, isAdmin, householdName }: MembersListProps) {
  return (
    <ul className="divide-y divide-line/70">
      {members.map((member) => {
        const isSelf = member.id === currentUserId;
        const isMemberAdmin = member.role === "admin";
        return (
          <li
            key={member.id}
            className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold ${avatarTone(member.fullName)}`}
              >
                {initials(member.fullName)}
              </span>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-semibold text-ink">
                  <span className="truncate">{member.fullName}</span>
                  {isSelf ? (
                    <span className="rounded-full bg-paper-deep px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                      You
                    </span>
                  ) : null}
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      isMemberAdmin
                        ? "bg-[#24262a] text-[#d4d7dd]"
                        : "bg-paper-deep text-ink-soft"
                    }`}
                  >
                    {isMemberAdmin ? (
                      <Crown className="size-2.5" aria-hidden="true" />
                    ) : (
                      <Users className="size-2.5" aria-hidden="true" />
                    )}
                    {isMemberAdmin ? "Admin" : "Member"}
                  </span>
                </p>
                <p className="truncate text-xs text-ink-soft">{member.email}</p>
              </div>
            </div>

            {isAdmin ? (
              <div className="flex flex-wrap items-center gap-2 pl-[52px] sm:justify-end sm:pl-0">
                <ActionButton
                  action={() =>
                    setMemberRoleAction(member.id, isMemberAdmin ? "member" : "admin")
                  }
                  confirm={{
                    title: isMemberAdmin ? "Remove admin access?" : "Make household admin?",
                    message: isMemberAdmin
                      ? `${isSelf ? "You" : member.fullName} will become a regular member. They can still add and manage expenses, income, budgets, bills and categories, but can't manage the household or its members.`
                      : `${isSelf ? "You" : member.fullName} will be able to rename the household, rotate the invite code, change roles and remove members.`,
                    confirmLabel: isMemberAdmin ? "Make member" : "Make admin",
                  }}
                  successMessage={
                    isMemberAdmin
                      ? `${isSelf ? "You are" : member.fullName + " is"} now a member.`
                      : `${isSelf ? "You are" : member.fullName + " is"} now an admin.`
                  }
                  variant="outline"
                  size="sm"
                  className="h-8 px-3 text-xs"
                >
                  {isMemberAdmin ? (
                    <>
                      <Users className="size-3.5" /> Make member
                    </>
                  ) : (
                    <>
                      <Crown className="size-3.5" /> Make admin
                    </>
                  )}
                </ActionButton>
                {!isSelf ? (
                  <ActionButton
                    action={() => removeMemberAction(member.id)}
                    confirm={{
                      title: `Remove ${member.fullName}?`,
                      message: `${member.fullName} will lose access to ${householdName}. Their past expenses and income stay in the household history. They can rejoin later with a fresh invite code.`,
                      confirmLabel: "Remove member",
                      tone: "danger",
                    }}
                    successMessage={`${member.fullName} was removed from the household.`}
                    variant="danger-soft"
                    size="sm"
                    className="h-8 px-3 text-xs"
                  >
                    <Trash2 className="size-3.5" /> Remove
                  </ActionButton>
                ) : null}
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
