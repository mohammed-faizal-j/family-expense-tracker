"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deleteCategoryAction } from "@/actions/categories";
import { ActionButton } from "@/components/ui/ActionButton";
import { buttonClass } from "@/components/ui/button-styles";
import { withAlpha } from "@/lib/format";
import type { Category } from "@/lib/types";
import { CategoryDialog } from "./CategoryDialog";

type DialogState = { mode: "new" } | { mode: "edit"; category: Category } | null;

export function CategoriesManager({ categories }: { categories: Category[] }) {
  const [dialog, setDialog] = useState<DialogState>(null);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          {categories.length} {categories.length === 1 ? "category" : "categories"} · shared by the
          whole household
        </p>
        <button
          type="button"
          onClick={() => setDialog({ mode: "new" })}
          className={buttonClass("outline", "sm")}
        >
          <Plus className="size-4" /> Add category
        </button>
      </div>

      {categories.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-line bg-paper/60 px-4 py-6 text-center text-sm text-ink-soft">
          No categories yet. Add one so you can start logging expenses.
        </p>
      ) : (
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex items-center gap-3 rounded-2xl border border-line bg-[#1a1c1f] px-3.5 py-3"
            >
              <span
                className="grid size-10 shrink-0 place-items-center rounded-xl text-lg"
                style={{ backgroundColor: withAlpha(category.color, 0.16) }}
                aria-hidden="true"
              >
                {category.icon}
              </span>
              <p className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">
                {category.name}
              </p>
              <button
                type="button"
                onClick={() => setDialog({ mode: "edit", category })}
                aria-label={`Edit ${category.name}`}
                title="Edit category"
                className={buttonClass("ghost", "icon-sm")}
              >
                <Pencil className="size-4" />
              </button>
              <ActionButton
                action={() => deleteCategoryAction(category.id)}
                confirm={{
                  title: `Delete “${category.name}”?`,
                  message:
                    "This removes the category from budgets and pickers. Categories that already have expenses or bills attached can't be deleted until those are moved or removed.",
                  confirmLabel: "Delete category",
                  tone: "danger",
                }}
                successMessage={`“${category.name}” deleted.`}
                variant="ghost"
                size="icon-sm"
                className="hover:bg-rose-500/10 hover:text-rose-300"
                aria-label={`Delete ${category.name}`}
                title="Delete category"
              >
                <Trash2 className="size-4" />
              </ActionButton>
            </li>
          ))}
        </ul>
      )}

      {dialog ? (
        <CategoryDialog
          key={dialog.mode === "edit" ? dialog.category.id : "new"}
          onClose={() => setDialog(null)}
          category={dialog.mode === "edit" ? dialog.category : undefined}
        />
      ) : null}
    </div>
  );
}
