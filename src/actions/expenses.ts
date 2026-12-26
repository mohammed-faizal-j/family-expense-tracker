"use server";

import { refresh } from "next/cache";
import { requireHousehold } from "@/lib/auth";
import { formText, validateExpenseForm } from "@/lib/forms";
import { createStore } from "@/lib/store";
import { storeError } from "@/lib/store/types";
import type { ActionResult } from "@/lib/types";

/** Creates (no `id`) or updates (with `id`) an expense from the expense dialog. */
export async function saveExpenseAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const id = formText(formData, "id");
  const result = validateExpenseForm(formData);
  if (!result.values) return { fieldErrors: result.fieldErrors };

  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    const values = result.values;
    const input = {
      amountPaise: values.amountPaise,
      description: values.description,
      categoryId: values.categoryId,
      spentOn: values.spentOn,
      notes: values.notes,
      userId: values.userId || user.id,
    };
    if (id) await store.updateExpense(id, input);
    else await store.createExpense(input);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}

export async function deleteExpenseAction(id: string): Promise<ActionResult> {
  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    await store.deleteExpense(id);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}
