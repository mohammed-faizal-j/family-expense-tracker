import { isValidISODate } from "./dates";
import { parseAmountToPaise } from "./format";

/** Pure form-data validators shared by the server actions. */

export function formText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export interface FieldResult<T> {
  values?: T;
  fieldErrors: Record<string, string>;
}

function amountField(formData: FormData, fieldErrors: Record<string, string>): number | null {
  const raw = formText(formData, "amount").trim();
  if (!raw) {
    fieldErrors.amount = "Enter an amount.";
    return null;
  }
  const paise = parseAmountToPaise(raw);
  if (paise === null) {
    fieldErrors.amount = "Enter a valid amount like 450 or 450.50.";
    return null;
  }
  return paise;
}

function notesField(formData: FormData, fieldErrors: Record<string, string>): string | null {
  const raw = formText(formData, "notes").trim();
  if (raw.length > 500) fieldErrors.notes = "Notes must be at most 500 characters.";
  return raw || null;
}

export interface ExpenseFields {
  amountPaise: number;
  description: string;
  categoryId: string;
  spentOn: string;
  notes: string | null;
  userId: string;
}

export function validateExpenseForm(formData: FormData): FieldResult<ExpenseFields> {
  const fieldErrors: Record<string, string> = {};
  const amountPaise = amountField(formData, fieldErrors);

  const description = formText(formData, "description").trim();
  if (!description) fieldErrors.description = "What was this for?";
  else if (description.length > 80) fieldErrors.description = "Keep it under 80 characters.";

  const categoryId = formText(formData, "categoryId");
  if (!categoryId) fieldErrors.categoryId = "Pick a category.";

  const spentOn = formText(formData, "spentOn");
  if (!isValidISODate(spentOn)) fieldErrors.spentOn = "Pick a valid date.";

  const notes = notesField(formData, fieldErrors);
  const userId = formText(formData, "userId");

  if (Object.keys(fieldErrors).length > 0 || amountPaise === null) return { fieldErrors };
  return { fieldErrors, values: { amountPaise, description, categoryId, spentOn, notes, userId } };
}

export interface IncomeFields {
  amountPaise: number;
  source: string;
  receivedOn: string;
  notes: string | null;
  userId: string;
}

export function validateIncomeForm(formData: FormData): FieldResult<IncomeFields> {
  const fieldErrors: Record<string, string> = {};
  const amountPaise = amountField(formData, fieldErrors);

  const source = formText(formData, "source").trim();
  if (!source) fieldErrors.source = "Where did this come from?";
  else if (source.length > 80) fieldErrors.source = "Keep it under 80 characters.";

  const receivedOn = formText(formData, "receivedOn");
  if (!isValidISODate(receivedOn)) fieldErrors.receivedOn = "Pick a valid date.";

  const notes = notesField(formData, fieldErrors);
  const userId = formText(formData, "userId");

  if (Object.keys(fieldErrors).length > 0 || amountPaise === null) return { fieldErrors };
  return { fieldErrors, values: { amountPaise, source, receivedOn, notes, userId } };
}

export interface BillFields {
  name: string;
  amountPaise: number;
  dueDay: number;
  categoryId: string;
  notes: string | null;
}

export function validateBillForm(formData: FormData): FieldResult<BillFields> {
  const fieldErrors: Record<string, string> = {};
  const amountPaise = amountField(formData, fieldErrors);

  const name = formText(formData, "name").trim();
  if (!name) fieldErrors.name = "Give this bill a name.";
  else if (name.length > 60) fieldErrors.name = "Keep it under 60 characters.";

  const dueRaw = formText(formData, "dueDay").trim();
  const dueDay = /^\d{1,2}$/.test(dueRaw) ? Number(dueRaw) : NaN;
  if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
    fieldErrors.dueDay = "Enter a day between 1 and 31.";
  }

  const categoryId = formText(formData, "categoryId");
  if (!categoryId) fieldErrors.categoryId = "Pick a category.";

  const notes = notesField(formData, fieldErrors);

  if (Object.keys(fieldErrors).length > 0 || amountPaise === null) return { fieldErrors };
  return { fieldErrors, values: { name, amountPaise, dueDay, categoryId, notes } };
}

export interface CategoryFields {
  name: string;
  icon: string;
  color: string;
}

export function validateCategoryForm(formData: FormData): FieldResult<CategoryFields> {
  const fieldErrors: Record<string, string> = {};

  const name = formText(formData, "name").trim();
  if (!name) fieldErrors.name = "Give the category a name.";
  else if (name.length > 30) fieldErrors.name = "Keep it under 30 characters.";

  const iconRaw = formText(formData, "icon").trim();
  const icon = iconRaw || "📦";
  if (icon.length > 8) fieldErrors.icon = "Use a single emoji.";

  const colorRaw = formText(formData, "color").trim();
  const color = /^#[0-9a-fA-F]{6}$/.test(colorRaw) ? colorRaw.toLowerCase() : "";
  if (!color) fieldErrors.color = "Pick a colour.";

  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };
  return { fieldErrors, values: { name, icon, color } };
}

export function validateBudgetForm(formData: FormData): FieldResult<{ categoryId: string; amountPaise: number }> {
  const fieldErrors: Record<string, string> = {};
  const amountPaise = amountField(formData, fieldErrors);
  const categoryId = formText(formData, "categoryId");
  if (!categoryId) fieldErrors.categoryId = "Pick a category.";
  if (Object.keys(fieldErrors).length > 0 || amountPaise === null) return { fieldErrors };
  return { fieldErrors, values: { categoryId, amountPaise } };
}

export function validateName(value: string, label: string, max: number): string | null {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length > max) return `${label} must be at most ${max} characters.`;
  return null;
}
