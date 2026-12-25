"use server";

import { refresh } from "next/cache";
import { requireHousehold } from "@/lib/auth";
import { validateBudgetForm } from "@/lib/forms";
import { createStore } from "@/lib/store";
import { storeError } from "@/lib/store/types";
import type { ActionResult } from "@/lib/types";

/** Sets (or replaces) the monthly budget for one category. */
export async function saveBudgetAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const result = validateBudgetForm(formData);
  if (!result.values) return { fieldErrors: result.fieldErrors };

  await requireHousehold();
  try {
    const store = await createStore();
    await store.setBudget(result.values.categoryId, result.values.amountPaise);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}

export async function deleteBudgetAction(id: string): Promise<ActionResult> {
  await requireHousehold();
  try {
    const store = await createStore();
    await store.deleteBudget(id);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}

export async function deleteBudgetForCategoryAction(categoryId: string): Promise<ActionResult> {
  await requireHousehold();
  try {
    const store = await createStore();
    const budgets = await store.listBudgets();
    const budget = budgets.find((item) => item.categoryId === categoryId);
    if (!budget) return { error: "That budget no longer exists." };
    await store.deleteBudget(budget.id);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}
