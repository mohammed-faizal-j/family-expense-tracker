"use server";

import { refresh } from "next/cache";
import { requireHousehold } from "@/lib/auth";
import { formText, validateName } from "@/lib/forms";
import { createStore } from "@/lib/store";
import { storeError } from "@/lib/store/types";
import type { ActionResult, Role } from "@/lib/types";

export async function updateProfileAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const fullName = formText(formData, "fullName").trim();
  const nameError = validateName(fullName, "Name", 80);
  if (nameError) return { fieldErrors: { fullName: nameError } };

  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    await store.updateProfile(fullName);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}

export async function updateHouseholdNameAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const name = formText(formData, "name").trim();
  const nameError = validateName(name, "Household name", 60);
  if (nameError) return { fieldErrors: { name: nameError } };

  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    await store.updateHouseholdName(name);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}

export async function regenerateInviteCodeAction(): Promise<ActionResult> {
  const user = await requireHousehold();
  let inviteCode = "";
  try {
    const store = await createStore(user);
    inviteCode = await store.regenerateInviteCode();
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true, inviteCode };
}

export async function setMemberRoleAction(memberId: string, role: Role): Promise<ActionResult> {
  const user = await requireHousehold();
  if (role !== "admin" && role !== "member") return { error: "Invalid role." };
  try {
    const store = await createStore(user);
    await store.setMemberRole(memberId, role);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}

export async function removeMemberAction(memberId: string): Promise<ActionResult> {
  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    await store.removeMember(memberId);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}

/** Admin only: wipes expenses, income, budgets and bills but keeps logins and categories. */
export async function clearHouseholdDataAction(): Promise<ActionResult> {
  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    await store.clearHouseholdData();
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}
