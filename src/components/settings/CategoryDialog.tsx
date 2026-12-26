"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { saveCategoryAction } from "@/actions/categories";
import { buttonClass } from "@/components/ui/button-styles";
import { FieldError, FormError, Input, Label } from "@/components/ui/form";
import { Modal } from "@/components/ui/Modal";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useServerForm } from "@/components/ui/useServerForm";
import type { Category } from "@/lib/types";

const PALETTE = [
  "#4ade80",
  "#d2d5da",
  "#0ea5e9",
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#14b8a6",
  "#64748b",
  "#78716c",
];

const EMOJIS = [
  "📦",
  "🛒",
  "🏠",
  "💡",
  "🚗",
  "🍽️",
  "💊",
  "🎓",
  "🛍️",
  "🎬",
  "🧹",
  "☕",
  "🎁",
  "✈️",
  "🐾",
  "📱",
  "🏋️",
  "🧾",
];

interface CategoryDialogProps {
  onClose: () => void;
  category?: Category;
}

export function CategoryDialog({ onClose, category }: CategoryDialogProps) {
  const editing = Boolean(category);
  const [icon, setIcon] = useState(category?.icon ?? "📦");
  const [color, setColor] = useState(category?.color ?? PALETTE[0]);
  const { state, formAction, pending } = useServerForm(saveCategoryAction, {
    successMessage: editing ? "Category updated." : "Category added.",
    onSuccess: onClose,
  });
  const errors = state.fieldErrors ?? {};

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? "Edit category" : "New category"}
      description="Categories group your spending across budgets and reports."
    >
      <form action={formAction} className="space-y-5" noValidate>
        {category ? <input type="hidden" name="id" value={category.id} /> : null}
        <FormError message={state.error} />

        <div className="grid gap-4 sm:grid-cols-[1fr_96px]">
          <div>
            <Label htmlFor="category-name">Name</Label>
            <Input
              id="category-name"
              name="name"
              type="text"
              placeholder="e.g. Pets, Travel"
              maxLength={30}
              autoComplete="off"
              defaultValue={category?.name ?? ""}
              invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "category-name-error" : undefined}
            />
            <FieldError id="category-name-error" message={errors.name} />
          </div>
          <div>
            <Label htmlFor="category-icon">Icon</Label>
            <Input
              id="category-icon"
              name="icon"
              type="text"
              value={icon}
              onChange={(event) => setIcon(event.target.value)}
              placeholder="📦"
              maxLength={8}
              invalid={Boolean(errors.icon)}
              aria-describedby={errors.icon ? "category-icon-error" : undefined}
              className="text-center text-xl"
            />
            <FieldError id="category-icon-error" message={errors.icon} />
          </div>
        </div>

        <div>
          <Label>Quick emoji</Label>
          <div className="flex flex-wrap gap-1.5">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setIcon(emoji)}
                aria-label={`Use ${emoji}`}
                aria-pressed={icon === emoji}
                className={`grid size-9 place-items-center rounded-xl border text-lg transition ${
                  icon === emoji
                    ? "border-forest bg-forest/[0.07]"
                    : "border-line bg-[#1a1c1f] hover:bg-paper-deep/50"
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label>Colour</Label>
          <input type="hidden" name="color" value={color} />
          <div className="flex flex-wrap items-center gap-2.5">
            {PALETTE.map((swatch) => {
              const selected = color.toLowerCase() === swatch.toLowerCase();
              return (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  aria-label={`Use colour ${swatch}`}
                  aria-pressed={selected}
                  className={`grid size-8 place-items-center rounded-full transition ${
                    selected
                      ? "ring-2 ring-ink ring-offset-2 ring-offset-cream"
                      : "hover:scale-110"
                  }`}
                  style={{ backgroundColor: swatch }}
                >
                  {selected ? <Check className="size-4 text-white" /> : null}
                </button>
              );
            })}
            <label
              title="Pick a custom colour"
              className="relative grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full border border-dashed border-ink-soft/40 bg-[#1a1c1f] text-sm font-bold text-ink-soft transition hover:bg-paper-deep/50"
            >
              +
              <input
                type="color"
                value={color}
                onChange={(event) => setColor(event.target.value)}
                aria-label="Pick a custom colour"
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
          </div>
          <FieldError message={errors.color} />
        </div>

        <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={buttonClass("outline", "md")}>
            Cancel
          </button>
          <SubmitButton pendingText="Saving…" disabled={pending}>
            {editing ? "Save changes" : "Add category"}
          </SubmitButton>
        </div>
      </form>
    </Modal>
  );
}
