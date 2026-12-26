"use server";

import { refresh } from "next/cache";
import { requireHousehold } from "@/lib/auth";
import { formText, validateIncomeForm } from "@/lib/forms";
import { createStore } from "@/lib/store";
import { storeError } from "@/lib/store/types";
import type { ActionResult } from "@/lib/types";

/** Creates (no `id`) or updates (with `id`) an income entry. */
export async function saveIncomeAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const id = formText(formData, "id");
  const result = validateIncomeForm(formData);
  if (!result.values) return { fieldErrors: result.fieldErrors };

  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    const values = result.values;
    const input = {
      amountPaise: values.amountPaise,
      source: values.source,
      receivedOn: values.receivedOn,
      notes: values.notes,
      userId: values.userId || user.id,
    };
    if (id) await store.updateIncome(id, input);
    else await store.createIncome(input);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}

export async function deleteIncomeAction(id: string): Promise<ActionResult> {
  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    await store.deleteIncome(id);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}
