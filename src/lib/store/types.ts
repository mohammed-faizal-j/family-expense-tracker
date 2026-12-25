import type {
  Bill,
  BillInput,
  Budget,
  Category,
  CategoryInput,
  DateRange,
  Expense,
  ExpenseInput,
  Household,
  Income,
  IncomeInput,
  Member,
  Role,
} from "@/lib/types";

/**
 * Everything needed to fill an empty household with sample data in one go.
 * Entries mirror the create inputs; `userId` is honoured only for admins
 * (other members' entries are attributed to the caller, same as create*).
 */
export interface SeedPlan {
  budgets: Array<{ categoryId: string; amountPaise: number }>;
  expenses: ExpenseInput[];
  incomes: IncomeInput[];
  bills: BillInput[];
  /** Bill (looked up by name among the plan's bills) to mark paid, if any. */
  paidBill: { name: string; period: string } | null;
}

/**
 * Everything the app can do with a household's data. Two implementations
 * exist: SQLite for zero-setup local use and Supabase for the cloud.
 * Both enforce the same rules:
 *  - every query is scoped to the signed-in user's household
 *  - any member manages expenses, income, budgets, categories and bills
 *  - members may only edit/delete their own expenses and income; admins can edit any
 *  - only admins manage the household: rename, invite code, roles, removing members
 */
export interface Store {
  getHousehold(): Promise<Household>;
  updateHouseholdName(name: string): Promise<void>;
  regenerateInviteCode(): Promise<string>;
  listMembers(): Promise<Member[]>;
  setMemberRole(memberId: string, role: Role): Promise<void>;
  removeMember(memberId: string): Promise<void>;
  updateProfile(fullName: string): Promise<void>;

  listCategories(): Promise<Category[]>;
  createCategory(input: CategoryInput): Promise<void>;
  updateCategory(id: string, input: CategoryInput): Promise<void>;
  deleteCategory(id: string): Promise<void>;

  listExpenses(range?: DateRange): Promise<Expense[]>;
  createExpense(input: ExpenseInput): Promise<void>;
  updateExpense(id: string, input: ExpenseInput): Promise<void>;
  deleteExpense(id: string): Promise<void>;

  listIncomes(range?: DateRange): Promise<Income[]>;
  createIncome(input: IncomeInput): Promise<void>;
  updateIncome(id: string, input: IncomeInput): Promise<void>;
  deleteIncome(id: string): Promise<void>;

  listBudgets(): Promise<Budget[]>;
  setBudget(categoryId: string, amountPaise: number): Promise<void>;
  deleteBudget(id: string): Promise<void>;

  listBills(): Promise<Bill[]>;
  createBill(input: BillInput): Promise<void>;
  updateBill(id: string, input: BillInput): Promise<void>;
  deleteBill(id: string): Promise<void>;
  /** Creates the linked expense and marks the bill paid for `period` (YYYY-MM). */
  markBillPaid(billId: string, period: string): Promise<void>;
  /** Removes the linked expense and clears the paid flag for `period`. */
  undoBillPaid(billId: string, period: string): Promise<void>;

  /** Admin only: deletes all expenses, income, budgets and bills (including sample data). */
  clearHouseholdData(): Promise<void>;

  /**
   * Fills a household with demo records (budgets, expenses, income, bills and
   * one paid bill). The caller checks that the household is empty.
   */
  seedSampleData(plan: SeedPlan): Promise<void>;
}

/** Thrown for expected, user-facing failures (validation, permissions, not found). */
export class StoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StoreError";
  }
}

export function storeError(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (error instanceof StoreError) return error.message;
  if (error instanceof Error && error.message) {
    // Postgres RAISE EXCEPTION messages from our RPCs arrive via PostgREST.
    return error.message;
  }
  return fallback;
}
