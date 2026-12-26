export type Role = "admin" | "member";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  householdId: string | null;
  role: Role;
  householdName: string | null;
}

export type HouseholdUser = AuthUser & { householdId: string };

export interface Household {
  id: string;
  name: string;
  inviteCode: string;
  createdAt: string;
}

export interface Member {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  joinedAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface CategoryInput {
  name: string;
  icon: string;
  color: string;
}

export interface Expense {
  id: string;
  amountPaise: number;
  description: string;
  notes: string | null;
  spentOn: string;
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  userId: string;
  userName: string;
  billId: string | null;
  billPeriod: string | null;
  createdAt: string;
}

export interface ExpenseInput {
  amountPaise: number;
  description: string;
  notes: string | null;
  spentOn: string;
  categoryId: string;
  userId: string;
}

export interface Income {
  id: string;
  amountPaise: number;
  source: string;
  notes: string | null;
  receivedOn: string;
  userId: string;
  userName: string;
  createdAt: string;
}

export interface IncomeInput {
  amountPaise: number;
  source: string;
  notes: string | null;
  receivedOn: string;
  userId: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  amountPaise: number;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
}

export interface Bill {
  id: string;
  name: string;
  amountPaise: number;
  dueDay: number;
  notes: string | null;
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  lastPaidPeriod: string | null;
  lastPaidBy: string | null;
  lastPaidByName: string | null;
  createdAt: string;
}

export interface BillInput {
  name: string;
  amountPaise: number;
  dueDay: number;
  notes: string | null;
  categoryId: string;
}

export interface DateRange {
  from?: string;
  to?: string;
}

/** Shape returned by server actions that back a form. */
export interface ActionResult {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  needsEmailConfirm?: boolean;
  /** Returned by regenerateInviteCodeAction so the UI can toast the new code. */
  inviteCode?: string;
}

export const DEFAULT_CATEGORIES: ReadonlyArray<CategoryInput> = [
  { name: "Groceries", icon: "🛒", color: "#4ade80" },
  { name: "Rent", icon: "🏠", color: "#6366f1" },
  { name: "Utilities", icon: "💡", color: "#f59e0b" },
  { name: "Transport", icon: "🚗", color: "#0ea5e9" },
  { name: "Dining Out", icon: "🍽️", color: "#f97316" },
  { name: "Health", icon: "💊", color: "#ef4444" },
  { name: "Education", icon: "🎓", color: "#8b5cf6" },
  { name: "Shopping", icon: "🛍️", color: "#ec4899" },
  { name: "Entertainment", icon: "🎬", color: "#14b8a6" },
  { name: "Household", icon: "🧹", color: "#64748b" },
  { name: "Other", icon: "📦", color: "#78716c" },
];
