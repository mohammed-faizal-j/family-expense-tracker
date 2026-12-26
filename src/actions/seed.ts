"use server";

import { refresh } from "next/cache";
import { requireHousehold } from "@/lib/auth";
import { addMonths, currentMonth, daysInMonth, todayISO } from "@/lib/dates";
import { createStore } from "@/lib/store";
import { storeError, type SeedPlan } from "@/lib/store/types";
import type { ActionResult, Category } from "@/lib/types";

/** Three months of realistic household activity, in rupees. */

const SAMPLE_BUDGETS: ReadonlyArray<readonly [category: string, rupees: number]> = [
  ["Groceries", 9000],
  ["Dining Out", 3000],
  ["Transport", 3500],
  ["Utilities", 4000],
  ["Shopping", 4000],
  ["Entertainment", 2000],
  ["Health", 2000],
  ["Education", 1500],
];

const SAMPLE_INCOMES: ReadonlyArray<{
  owner: number;
  source: string;
  rupees: number;
  day: number;
  notes: string | null;
}> = [
  { owner: 0, source: "Monthly salary", rupees: 75000, day: 1, notes: "Take-home pay" },
  { owner: 1, source: "Tuition classes", rupees: 12000, day: 7, notes: null },
];

const SAMPLE_EXPENSES: ReadonlyArray<{
  category: string;
  description: string;
  rupees: number;
  day: number;
  owner: number;
}> = [
  { category: "Groceries", description: "Weekly groceries", rupees: 3200, day: 3, owner: 0 },
  { category: "Groceries", description: "Fruits and vegetables", rupees: 1400, day: 14, owner: 1 },
  { category: "Dining Out", description: "Family dinner", rupees: 1800, day: 9, owner: 0 },
  { category: "Transport", description: "Petrol", rupees: 1500, day: 6, owner: 0 },
  { category: "Transport", description: "Auto and cab rides", rupees: 650, day: 18, owner: 1 },
  { category: "Health", description: "Pharmacy", rupees: 720, day: 16, owner: 1 },
  { category: "Education", description: "School books and stationery", rupees: 1200, day: 8, owner: 0 },
  { category: "Entertainment", description: "Movie night", rupees: 900, day: 21, owner: 0 },
  { category: "Shopping", description: "Clothes", rupees: 2500, day: 22, owner: 1 },
  { category: "Household", description: "Cleaning supplies", rupees: 800, day: 11, owner: 1 },
];

const SAMPLE_BILLS: ReadonlyArray<{
  name: string;
  category: string;
  rupees: number;
  dueDay: number;
  notes: string | null;
}> = [
  { name: "House rent", category: "Rent", rupees: 18000, dueDay: 5, notes: "Transferred to the landlord" },
  { name: "Electricity bill", category: "Utilities", rupees: 1850, dueDay: 12, notes: "State electricity board" },
  { name: "Wi-Fi broadband", category: "Utilities", rupees: 799, dueDay: 15, notes: null },
  { name: "Mobile recharge", category: "Utilities", rupees: 499, dueDay: 20, notes: null },
  { name: "Gym membership", category: "Health", rupees: 1200, dueDay: 7, notes: null },
];

/**
 * Fills an empty household with three months of demo expenses, income,
 * budgets and recurring bills so every screen has something to show.
 */
export async function seedSampleDataAction(): Promise<ActionResult> {
  const user = await requireHousehold();
  try {
    const store = await createStore(user);
    const [categories, members, expenses, incomes, bills, budgets] = await Promise.all([
      store.listCategories(),
      store.listMembers(),
      store.listExpenses(),
      store.listIncomes(),
      store.listBills(),
      store.listBudgets(),
    ]);

    if (expenses.length + incomes.length + bills.length + budgets.length > 0) {
      return {
        error:
          "Sample data can only be added while the household has no expenses, income, bills or budgets yet.",
      };
    }
    if (categories.length === 0) {
      return { error: "Add at least one category before loading sample data." };
    }

    const byName = new Map(categories.map((category) => [category.name, category]));
    const pick = (preferred: string): Category =>
      byName.get(preferred) ?? byName.get("Other") ?? categories[0];

    const today = todayISO();
    const todayDay = Number(today.slice(8, 10));
    const month = currentMonth();
    const months = [addMonths(month, -2), addMonths(month, -1), month];
    const owners = members.length > 0 ? members : [{ id: user.id }];
    const ownerFor = (index: number) => owners[index % owners.length];

    // Build the whole plan first; the store decides how to write it (SQLite
    // writes one by one, Supabase sends one batch per table).
    const plan: SeedPlan = { budgets: [], expenses: [], incomes: [], bills: [], paidBill: null };

    for (const [categoryName, rupees] of SAMPLE_BUDGETS) {
      plan.budgets.push({ categoryId: pick(categoryName).id, amountPaise: rupees * 100 });
    }

    for (const targetMonth of months) {
      const lastDay = daysInMonth(targetMonth);
      const dateOn = (day: number) => {
        let capped = Math.min(day, lastDay);
        // Current month: keep sample entries on or before today.
        if (targetMonth === month) capped = Math.min(capped, todayDay);
        return `${targetMonth}-${String(capped).padStart(2, "0")}`;
      };

      for (const income of SAMPLE_INCOMES) {
        if (income.owner >= owners.length) continue;
        plan.incomes.push({
          amountPaise: income.rupees * 100,
          source: income.source,
          notes: income.notes,
          receivedOn: dateOn(income.day),
          userId: ownerFor(income.owner).id,
        });
      }

      for (const expense of SAMPLE_EXPENSES) {
        plan.expenses.push({
          amountPaise: expense.rupees * 100,
          description: expense.description,
          notes: null,
          spentOn: dateOn(expense.day),
          categoryId: pick(expense.category).id,
          userId: ownerFor(expense.owner).id,
        });
      }
    }

    for (const bill of SAMPLE_BILLS) {
      plan.bills.push({
        name: bill.name,
        amountPaise: bill.rupees * 100,
        dueDay: bill.dueDay,
        categoryId: pick(bill.category).id,
        notes: bill.notes,
      });
    }

    // Mark rent as paid for this month so bill states and reports tell a story.
    plan.paidBill = { name: "House rent", period: month };

    await store.seedSampleData(plan);
  } catch (error) {
    return { error: storeError(error) };
  }
  refresh();
  return { ok: true };
}
