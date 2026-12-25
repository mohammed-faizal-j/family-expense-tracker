import { daysBetween, dueDateFor, monthRange } from "./dates";
import type { Bill, Budget, Category, Expense, Income, Member } from "./types";

export interface BudgetRow {
  category: Category;
  budgetId: string | null;
  limitPaise: number | null;
  spentPaise: number;
  remainingPaise: number | null;
  pct: number;
  state: "none" | "ok" | "near" | "over";
}

export function sumPaise(items: ReadonlyArray<{ amountPaise: number }>): number {
  return items.reduce((total, item) => total + item.amountPaise, 0);
}

export function inRange(isoDate: string, range: { from?: string; to?: string }): boolean {
  if (range.from && isoDate < range.from) return false;
  if (range.to && isoDate > range.to) return false;
  return true;
}

export function inMonth(isoDate: string, month: string): boolean {
  return inRange(isoDate, monthRange(month));
}

/** One row per category, combining its budget (if any) with spending in the period. */
export function buildBudgetRows(
  categories: Category[],
  budgets: Budget[],
  expenses: Expense[],
): BudgetRow[] {
  const spentByCategory = new Map<string, number>();
  for (const expense of expenses) {
    spentByCategory.set(
      expense.categoryId,
      (spentByCategory.get(expense.categoryId) ?? 0) + expense.amountPaise,
    );
  }
  const budgetByCategory = new Map(budgets.map((b) => [b.categoryId, b]));

  const rows: BudgetRow[] = categories.map((category) => {
    const budget = budgetByCategory.get(category.id);
    const spentPaise = spentByCategory.get(category.id) ?? 0;
    if (!budget) {
      return {
        category,
        budgetId: null,
        limitPaise: null,
        spentPaise,
        remainingPaise: null,
        pct: 0,
        state: "none",
      };
    }
    const remainingPaise = budget.amountPaise - spentPaise;
    const pct = Math.round((spentPaise / budget.amountPaise) * 100);
    const state: BudgetRow["state"] =
      spentPaise > budget.amountPaise ? "over" : pct >= 85 ? "near" : "ok";
    return {
      category,
      budgetId: budget.id,
      limitPaise: budget.amountPaise,
      spentPaise,
      remainingPaise,
      pct,
      state,
    };
  });

  const order: Record<BudgetRow["state"], number> = { over: 0, near: 1, ok: 2, none: 3 };
  return rows.sort((a, b) => {
    if (a.state !== b.state) return order[a.state] - order[b.state];
    if (a.limitPaise !== null && b.limitPaise !== null) return b.pct - a.pct;
    if (a.limitPaise !== null) return -1;
    if (b.limitPaise !== null) return 1;
    return b.spentPaise - a.spentPaise || a.category.name.localeCompare(b.category.name);
  });
}

export function budgetTotals(rows: BudgetRow[]): {
  limitPaise: number;
  spentPaise: number;
  remainingPaise: number;
  pct: number;
} {
  let limitPaise = 0;
  let spentPaise = 0;
  for (const row of rows) {
    if (row.limitPaise === null) continue;
    limitPaise += row.limitPaise;
    spentPaise += row.spentPaise;
  }
  return {
    limitPaise,
    spentPaise,
    remainingPaise: limitPaise - spentPaise,
    pct: limitPaise > 0 ? Math.round((spentPaise / limitPaise) * 100) : 0,
  };
}

export interface CategorySlice {
  categoryId: string;
  name: string;
  icon: string;
  color: string;
  totalPaise: number;
  count: number;
  share: number;
}

export function categoryBreakdown(expenses: Expense[]): CategorySlice[] {
  const map = new Map<string, CategorySlice>();
  let total = 0;
  for (const expense of expenses) {
    total += expense.amountPaise;
    const existing = map.get(expense.categoryId);
    if (existing) {
      existing.totalPaise += expense.amountPaise;
      existing.count += 1;
    } else {
      map.set(expense.categoryId, {
        categoryId: expense.categoryId,
        name: expense.categoryName,
        icon: expense.categoryIcon,
        color: expense.categoryColor,
        totalPaise: expense.amountPaise,
        count: 1,
        share: 0,
      });
    }
  }
  const slices = [...map.values()];
  for (const slice of slices) {
    slice.share = total > 0 ? slice.totalPaise / total : 0;
  }
  return slices.sort((a, b) => b.totalPaise - a.totalPaise);
}

export interface MemberSlice {
  userId: string;
  name: string;
  totalPaise: number;
  count: number;
  share: number;
}

export function memberBreakdown(expenses: Expense[], members: Pick<Member, "id" | "fullName">[]): MemberSlice[] {
  const names = new Map(members.map((m) => [m.id, m.fullName]));
  const map = new Map<string, MemberSlice>();
  for (const member of members) {
    map.set(member.id, { userId: member.id, name: member.fullName, totalPaise: 0, count: 0, share: 0 });
  }
  let total = 0;
  for (const expense of expenses) {
    total += expense.amountPaise;
    const existing = map.get(expense.userId);
    if (existing) {
      existing.totalPaise += expense.amountPaise;
      existing.count += 1;
    } else {
      map.set(expense.userId, {
        userId: expense.userId,
        name: names.get(expense.userId) ?? expense.userName ?? "Former member",
        totalPaise: expense.amountPaise,
        count: 1,
        share: 0,
      });
    }
  }
  const slices = [...map.values()];
  for (const slice of slices) {
    slice.share = total > 0 ? slice.totalPaise / total : 0;
  }
  return slices.sort((a, b) => b.totalPaise - a.totalPaise);
}

export interface MonthCashflow {
  month: string;
  incomePaise: number;
  expensePaise: number;
  netPaise: number;
}

export function monthlyCashflow(expenses: Expense[], incomes: Income[], months: string[]): MonthCashflow[] {
  return months.map((month) => {
    const incomePaise = sumPaise(incomes.filter((i) => inMonth(i.receivedOn, month)));
    const expensePaise = sumPaise(expenses.filter((e) => inMonth(e.spentOn, month)));
    return { month, incomePaise, expensePaise, netPaise: incomePaise - expensePaise };
  });
}

export type BillState = "paid" | "overdue" | "due-soon" | "upcoming";

export interface BillStatus {
  dueDate: string;
  paid: boolean;
  daysUntil: number;
  state: BillState;
}

export function billStatus(bill: Pick<Bill, "dueDay" | "lastPaidPeriod">, month: string, today: string): BillStatus {
  const dueDate = dueDateFor(month, bill.dueDay);
  const paid = bill.lastPaidPeriod === month;
  const daysUntil = daysBetween(today, dueDate);
  const state: BillState = paid
    ? "paid"
    : daysUntil < 0
      ? "overdue"
      : daysUntil <= 7
        ? "due-soon"
        : "upcoming";
  return { dueDate, paid, daysUntil, state };
}

export function dueLabel(status: Pick<BillStatus, "paid" | "daysUntil">): string {
  if (status.paid) return "Paid this month";
  if (status.daysUntil === 0) return "Due today";
  if (status.daysUntil === 1) return "Due tomorrow";
  if (status.daysUntil > 1) return `Due in ${status.daysUntil} days`;
  if (status.daysUntil === -1) return "Overdue by 1 day";
  return `Overdue by ${Math.abs(status.daysUntil)} days`;
}

/** Percentage change from previous to current; null when there is no baseline. */
export function changePct(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}
