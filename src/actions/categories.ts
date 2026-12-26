"use server";

import { refresh } from "next/cache";
import { requireHousehold } from "@/lib/auth";
import { formText, validateCategoryForm } from "@/lib/forms";
import { createStore } from "@/lib/store";
import { storeError } from "@/lib/store/types";
import type { ActionResult } from "@/lib/types";

/** Adds (no `id`) or edits (with `id`) a spending category. */
export async function saveCategoryAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const id = formText(formData, "id");
  const result = validateCategoryForm(formData);
  if (!result.values) return { fieldErrors: result.fieldErrors };

  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    if (id) await store.updateCategory(id, result.values);
    else await store.createCategory(result.values);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    await store.deleteCategory(id);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}
