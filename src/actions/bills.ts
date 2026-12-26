"use server";

import { refresh } from "next/cache";
import { requireHousehold } from "@/lib/auth";
import { isValidMonth } from "@/lib/dates";
import { formText, validateBillForm } from "@/lib/forms";
import { createStore } from "@/lib/store";
import { storeError } from "@/lib/store/types";
import type { ActionResult } from "@/lib/types";

/** Adds (no `id`) or edits (with `id`) a recurring monthly bill. */
export async function saveBillAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const id = formText(formData, "id");
  const result = validateBillForm(formData);
  if (!result.values) return { fieldErrors: result.fieldErrors };

  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    if (id) await store.updateBill(id, result.values);
    else await store.createBill(result.values);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}

export async function deleteBillAction(id: string): Promise<ActionResult> {
  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    await store.deleteBill(id);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}

/** Marks a bill paid for a YYYY-MM period, recording the linked expense. */
export async function markBillPaidAction(billId: string, period: string): Promise<ActionResult> {
  const user = await requireHousehold();
  if (!isValidMonth(period)) return { error: "Invalid billing month." };
  try {
    const store = await createStore(user);
    await store.markBillPaid(billId, period);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}

/** Reverses a bill payment for a YYYY-MM period and removes the linked expense. */
export async function undoBillPaidAction(billId: string, period: string): Promise<ActionResult> {
  const user = await requireHousehold();
  if (!isValidMonth(period)) return { error: "Invalid billing month." };
  try {
    const store = await createStore(user);
    await store.undoBillPaid(billId, period);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}
