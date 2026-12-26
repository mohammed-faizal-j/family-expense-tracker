import "server-only";
import { dueDateFor, isValidISODate, isValidMonth, monthLabel } from "@/lib/dates";
import { DEFAULT_CATEGORIES } from "@/lib/types";
import type {
  AuthUser,
  Bill,
  BillInput,
  Budget,
  Category,
  CategoryInput,
  DateRange,
  Expense,
  ExpenseInput,
  Household,
  HouseholdUser,
  Income,
  IncomeInput,
  Member,
  Role,
} from "@/lib/types";
import { generateInviteCode, getDb, newId, nowISO, runInTransaction } from "./local-db";
import { getLocalSessionUser } from "./local-auth";
import { StoreError, type SeedPlan, type Store } from "./types";

interface HouseholdRow {
  id: string;
  name: string;
  invite_code: string;
  created_at: string;
}

interface MemberRow {
  id: string;
  full_name: string;
  email: string;
  role: string;
  joined_at: string;
}

interface CategoryRow {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface ExpenseRow {
  id: string;
  amount_paise: number;
  description: string;
  notes: string | null;
  spent_on: string;
  category_id: string;
  user_id: string;
  bill_id: string | null;
  bill_period: string | null;
  created_at: string;
  category_name: string;
  category_icon: string;
  category_color: string;
  user_name: string;
}

interface IncomeRow {
  id: string;
  amount_paise: number;
  source: string;
  notes: string | null;
  received_on: string;
  user_id: string;
  created_at: string;
  user_name: string;
}

interface BudgetRow {
  id: string;
  category_id: string;
  amount_paise: number;
  category_name: string;
  category_icon: string;
  category_color: string;
}

interface BillRow {
  id: string;
  name: string;
  amount_paise: number;
  due_day: number;
  notes: string | null;
  category_id: string;
  last_paid_period: string | null;
  last_paid_by: string | null;
  last_paid_by_name: string | null;
  created_at: string;
  category_name: string;
  category_icon: string;
  category_color: string;
}

/** Assign a SQL NULL to optional text without tripping strict typing. */
type SqlParam = string | number | null;

function cleanName(value: string, label: string, max = 60): string {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) throw new StoreError(`${label} is required.`);
  if (trimmed.length > max) throw new StoreError(`${label} must be at most ${max} characters.`);
  return trimmed;
}

function cleanNotes(value: string | null | undefined): string | null {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) return null;
  if (trimmed.length > 500) throw new StoreError("Notes must be at most 500 characters.");
  return trimmed;
}

function checkAmount(amountPaise: number): number {
  if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
    throw new StoreError("Enter an amount greater than zero.");
  }
  if (amountPaise > 9_99_99_99_999) throw new StoreError("That amount is too large.");
  return amountPaise;
}

function checkDueDay(dueDay: number): number {
  if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
    throw new StoreError("Due day must be a number between 1 and 31.");
  }
  return dueDay;
}

function checkDate(value: string, label: string): string {
  if (!isValidISODate(value)) throw new StoreError(`Enter a valid ${label.toLowerCase()}.`);
  return value;
}

function sqlErrorCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error) {
    return String((error as { code?: unknown }).code ?? "");
  }
  return "";
}

export function createLocalStore(actor?: HouseholdUser): Store {
  const db = getDb();

  async function requireActor(): Promise<AuthUser> {
    if (actor) return actor;
    const user = await getLocalSessionUser();
    if (!user) throw new StoreError("Please sign in to continue.");
    return user;
  }

  async function requireMember(): Promise<HouseholdUser> {
    const user = await requireActor();
    if (!user.householdId) throw new StoreError("Join or create a household first.");
    return { ...user, householdId: user.householdId };
  }

  async function requireAdmin(): Promise<HouseholdUser> {
    const user = await requireMember();
    if (user.role !== "admin") throw new StoreError("Only a household admin can do that.");
    return user;
  }

  function isHouseholdMember(userId: string, householdId: string): boolean {
    const row = db
      .prepare("SELECT 1 AS ok FROM users WHERE id = ? AND household_id = ?")
      .get(userId, householdId) as { ok: number } | undefined;
    return Boolean(row);
  }

  function getCategoryOrThrow(categoryId: string, householdId: string): CategoryRow {
    const row = db
      .prepare("SELECT id, name, icon, color FROM categories WHERE id = ? AND household_id = ?")
      .get(categoryId, householdId) as CategoryRow | undefined;
    if (!row) throw new StoreError("That category no longer exists.");
    return row;
  }

  function assertCategoryNameFree(householdId: string, name: string, exceptId?: string): void {
    const row = db
      .prepare(
        "SELECT id FROM categories WHERE household_id = ? AND lower(name) = lower(?) AND id != ?",
      )
      .get(householdId, name, exceptId ?? "") as { id: string } | undefined;
    if (row) throw new StoreError(`A category called "${name}" already exists.`);
  }

  const EXPENSE_SELECT = `
    SELECT e.id, e.amount_paise, e.description, e.notes, e.spent_on, e.category_id,
           e.user_id, e.bill_id, e.bill_period, e.created_at,
           c.name AS category_name, c.icon AS category_icon, c.color AS category_color,
           u.full_name AS user_name
    FROM expenses e
    JOIN categories c ON c.id = e.category_id
    JOIN users u ON u.id = e.user_id
  `;

  const INCOME_SELECT = `
    SELECT i.id, i.amount_paise, i.source, i.notes, i.received_on, i.user_id, i.created_at,
           u.full_name AS user_name
    FROM incomes i
    JOIN users u ON u.id = i.user_id
  `;

  function mapExpense(row: ExpenseRow): Expense {
    return {
      id: row.id,
      amountPaise: row.amount_paise,
      description: row.description,
      notes: row.notes,
      spentOn: row.spent_on,
      categoryId: row.category_id,
      categoryName: row.category_name,
      categoryIcon: row.category_icon,
      categoryColor: row.category_color,
      userId: row.user_id,
      userName: row.user_name,
      billId: row.bill_id,
      billPeriod: row.bill_period,
      createdAt: row.created_at,
    };
  }

  function mapIncome(row: IncomeRow): Income {
    return {
      id: row.id,
      amountPaise: row.amount_paise,
      source: row.source,
      notes: row.notes,
      receivedOn: row.received_on,
      userId: row.user_id,
      userName: row.user_name,
      createdAt: row.created_at,
    };
  }

  function getExpenseRow(id: string, householdId: string): ExpenseRow | undefined {
    return db
      .prepare(`${EXPENSE_SELECT} WHERE e.id = ? AND e.household_id = ?`)
      .get(id, householdId) as ExpenseRow | undefined;
  }

  function getIncomeRow(id: string, householdId: string): IncomeRow | undefined {
    return db
      .prepare(`${INCOME_SELECT} WHERE i.id = ? AND i.household_id = ?`)
      .get(id, householdId) as IncomeRow | undefined;
  }

  const store: Store = {
    // ---------------------------------------------------------------- household
    async getHousehold(): Promise<Household> {
      const user = await requireMember();
      const row = db
        .prepare("SELECT id, name, invite_code, created_at FROM households WHERE id = ?")
        .get(user.householdId) as HouseholdRow | undefined;
      if (!row) throw new StoreError("Household not found.");
      return { id: row.id, name: row.name, inviteCode: row.invite_code, createdAt: row.created_at };
    },

    async updateHouseholdName(nameInput: string): Promise<void> {
      const admin = await requireAdmin();
      const name = cleanName(nameInput, "Household name");
      db.prepare("UPDATE households SET name = ? WHERE id = ?").run(name, admin.householdId);
    },

    async regenerateInviteCode(): Promise<string> {
      const admin = await requireAdmin();
      for (let attempt = 0; attempt < 10; attempt++) {
        const code = generateInviteCode();
        const taken = db.prepare("SELECT 1 AS ok FROM households WHERE invite_code = ?").get(code);
        if (taken) continue;
        db.prepare("UPDATE households SET invite_code = ? WHERE id = ?").run(code, admin.householdId);
        return code;
      }
      throw new StoreError("Could not create a new invite code. Please try again.");
    },

    async listMembers(): Promise<Member[]> {
      const user = await requireMember();
      const rows = db
        .prepare(
          `SELECT id, full_name, email, role, created_at AS joined_at
           FROM users WHERE household_id = ?
           ORDER BY CASE role WHEN 'admin' THEN 0 ELSE 1 END, created_at ASC`,
        )
        .all(user.householdId) as unknown as MemberRow[];
      return rows.map((row) => ({
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        role: row.role === "admin" ? "admin" : "member",
        joinedAt: row.joined_at,
      }));
    },

    async setMemberRole(memberId: string, role: Role): Promise<void> {
      const admin = await requireAdmin();
      if (role !== "admin" && role !== "member") throw new StoreError("Invalid role.");
      const target = db
        .prepare("SELECT id, role FROM users WHERE id = ? AND household_id = ?")
        .get(memberId, admin.householdId) as { id: string; role: string } | undefined;
      if (!target) throw new StoreError("That member is no longer part of this household.");
      if (target.role === role) return;
      if (target.role === "admin" && role === "member") {
        const count = db
          .prepare("SELECT COUNT(*) AS n FROM users WHERE household_id = ? AND role = 'admin'")
          .get(admin.householdId) as { n: number };
        if (count.n <= 1) throw new StoreError("A household needs at least one admin.");
      }
      db.prepare("UPDATE users SET role = ? WHERE id = ? AND household_id = ?").run(
        role,
        memberId,
        admin.householdId,
      );
    },

    async removeMember(memberId: string): Promise<void> {
      const admin = await requireAdmin();
      const target = db
        .prepare("SELECT id, role FROM users WHERE id = ? AND household_id = ?")
        .get(memberId, admin.householdId) as { id: string; role: string } | undefined;
      if (!target) throw new StoreError("That member is no longer part of this household.");
      if (target.id === admin.id) {
        throw new StoreError("You can't remove yourself. Ask another admin to do it.");
      }
      if (target.role === "admin") {
        const count = db
          .prepare("SELECT COUNT(*) AS n FROM users WHERE household_id = ? AND role = 'admin'")
          .get(admin.householdId) as { n: number };
        if (count.n <= 1) throw new StoreError("A household needs at least one admin.");
      }
      db.prepare("UPDATE users SET household_id = NULL, role = 'member' WHERE id = ?").run(memberId);
    },

    async updateProfile(fullNameInput: string): Promise<void> {
      const user = await requireActor();
      const fullName = cleanName(fullNameInput, "Name", 80);
      db.prepare("UPDATE users SET full_name = ? WHERE id = ?").run(fullName, user.id);
    },

    // ---------------------------------------------------------------- categories
    async listCategories(): Promise<Category[]> {
      const user = await requireMember();
      const rows = db
        .prepare(
          `SELECT id, name, icon, color FROM categories
           WHERE household_id = ? ORDER BY created_at ASC, name COLLATE NOCASE ASC`,
        )
        .all(user.householdId) as unknown as CategoryRow[];
      return rows.map((row) => ({ id: row.id, name: row.name, icon: row.icon, color: row.color }));
    },

    async createCategory(input: CategoryInput): Promise<void> {
      const user = await requireMember();
      const name = cleanName(input.name, "Category name", 30);
      const icon = cleanName(input.icon, "Icon", 8);
      const color = /^#[0-9a-fA-F]{6}$/.test(input.color) ? input.color : "#64748b";
      assertCategoryNameFree(user.householdId, name);
      db.prepare(
        "INSERT INTO categories (id, household_id, name, icon, color, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      ).run(newId(), user.householdId, name, icon, color, nowISO());
    },

    async updateCategory(id: string, input: CategoryInput): Promise<void> {
      const user = await requireMember();
      getCategoryOrThrow(id, user.householdId);
      const name = cleanName(input.name, "Category name", 30);
      const icon = cleanName(input.icon, "Icon", 8);
      const color = /^#[0-9a-fA-F]{6}$/.test(input.color) ? input.color : "#64748b";
      assertCategoryNameFree(user.householdId, name, id);
      db.prepare(
        "UPDATE categories SET name = ?, icon = ?, color = ? WHERE id = ? AND household_id = ?",
      ).run(name, icon, color, id, user.householdId);
    },

    async deleteCategory(id: string): Promise<void> {
      const user = await requireMember();
      getCategoryOrThrow(id, user.householdId);
      const expenseCount = db
        .prepare("SELECT COUNT(*) AS n FROM expenses WHERE category_id = ? AND household_id = ?")
        .get(id, user.householdId) as { n: number };
      const billCount = db
        .prepare("SELECT COUNT(*) AS n FROM bills WHERE category_id = ? AND household_id = ?")
        .get(id, user.householdId) as { n: number };
      const used: string[] = [];
      if (expenseCount.n > 0) used.push(`${expenseCount.n} expense${expenseCount.n === 1 ? "" : "s"}`);
      if (billCount.n > 0) used.push(`${billCount.n} bill${billCount.n === 1 ? "" : "s"}`);
      if (used.length > 0) {
        throw new StoreError(
          `This category is still used by ${used.join(" and ")}. Move or delete them before removing it.`,
        );
      }
      db.prepare("DELETE FROM categories WHERE id = ? AND household_id = ?").run(id, user.householdId);
    },

    // ---------------------------------------------------------------- expenses
    async listExpenses(range: DateRange = {}): Promise<Expense[]> {
      const user = await requireMember();
      let sql = `${EXPENSE_SELECT} WHERE e.household_id = ?`;
      const params: SqlParam[] = [user.householdId];
      if (range.from) {
        sql += " AND e.spent_on >= ?";
        params.push(range.from);
      }
      if (range.to) {
        sql += " AND e.spent_on <= ?";
        params.push(range.to);
      }
      sql += " ORDER BY e.spent_on DESC, e.created_at DESC";
      const rows = db.prepare(sql).all(...params) as unknown as ExpenseRow[];
      return rows.map(mapExpense);
    },

    async createExpense(input: ExpenseInput): Promise<void> {
      const user = await requireMember();
      const category = getCategoryOrThrow(input.categoryId, user.householdId);
      const amountPaise = checkAmount(input.amountPaise);
      const description = cleanName(input.description, "Description", 80);
      const notes = cleanNotes(input.notes);
      const spentOn = checkDate(input.spentOn, "Date");
      let ownerId = user.id;
      if (user.role === "admin" && input.userId) {
        if (!isHouseholdMember(input.userId, user.householdId)) {
          throw new StoreError("That member is no longer part of this household.");
        }
        ownerId = input.userId;
      }
      db.prepare(
        `INSERT INTO expenses
           (id, household_id, user_id, category_id, amount_paise, description, notes, spent_on, bill_id, bill_period, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?)`,
      ).run(
        newId(),
        user.householdId,
        ownerId,
        category.id,
        amountPaise,
        description,
        notes,
        spentOn,
        nowISO(),
      );
    },

    async updateExpense(id: string, input: ExpenseInput): Promise<void> {
      const user = await requireMember();
      const existing = getExpenseRow(id, user.householdId);
      if (!existing) throw new StoreError("That expense no longer exists.");
      if (user.role !== "admin" && existing.user_id !== user.id) {
        throw new StoreError("You can only edit expenses you added.");
      }
      const category = getCategoryOrThrow(input.categoryId, user.householdId);
      const amountPaise = checkAmount(input.amountPaise);
      const description = cleanName(input.description, "Description", 80);
      const notes = cleanNotes(input.notes);
      const spentOn = checkDate(input.spentOn, "Date");
      let ownerId = existing.user_id;
      if (user.role === "admin" && input.userId && input.userId !== existing.user_id) {
        if (!isHouseholdMember(input.userId, user.householdId)) {
          throw new StoreError("That member is no longer part of this household.");
        }
        ownerId = input.userId;
      }
      db.prepare(
        `UPDATE expenses
         SET user_id = ?, category_id = ?, amount_paise = ?, description = ?, notes = ?, spent_on = ?
         WHERE id = ? AND household_id = ?`,
      ).run(ownerId, category.id, amountPaise, description, notes, spentOn, id, user.householdId);
    },

    async deleteExpense(id: string): Promise<void> {
      const user = await requireMember();
      const existing = getExpenseRow(id, user.householdId);
      if (!existing) throw new StoreError("That expense no longer exists.");
      if (user.role !== "admin" && existing.user_id !== user.id) {
        throw new StoreError("You can only delete expenses you added.");
      }
      runInTransaction(() => {
        db.prepare("DELETE FROM expenses WHERE id = ? AND household_id = ?").run(id, user.householdId);
        // A bill-linked expense is the record of a bill being paid. If the
        // expense is removed, free the bill so it can be marked paid again.
        if (existing.bill_id && existing.bill_period) {
          db.prepare(
            `UPDATE bills SET last_paid_period = NULL, last_paid_by = NULL
             WHERE id = ? AND household_id = ? AND last_paid_period = ?`,
          ).run(existing.bill_id, user.householdId, existing.bill_period);
        }
      });
    },

    // ---------------------------------------------------------------- income
    async listIncomes(range: DateRange = {}): Promise<Income[]> {
      const user = await requireMember();
      let sql = `${INCOME_SELECT} WHERE i.household_id = ?`;
      const params: SqlParam[] = [user.householdId];
      if (range.from) {
        sql += " AND i.received_on >= ?";
        params.push(range.from);
      }
      if (range.to) {
        sql += " AND i.received_on <= ?";
        params.push(range.to);
      }
      sql += " ORDER BY i.received_on DESC, i.created_at DESC";
      const rows = db.prepare(sql).all(...params) as unknown as IncomeRow[];
      return rows.map(mapIncome);
    },

    async createIncome(input: IncomeInput): Promise<void> {
      const user = await requireMember();
      const amountPaise = checkAmount(input.amountPaise);
      const source = cleanName(input.source, "Source", 80);
      const notes = cleanNotes(input.notes);
      const receivedOn = checkDate(input.receivedOn, "Date");
      let ownerId = user.id;
      if (user.role === "admin" && input.userId) {
        if (!isHouseholdMember(input.userId, user.householdId)) {
          throw new StoreError("That member is no longer part of this household.");
        }
        ownerId = input.userId;
      }
      db.prepare(
        `INSERT INTO incomes
           (id, household_id, user_id, source, amount_paise, notes, received_on, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(newId(), user.householdId, ownerId, source, amountPaise, notes, receivedOn, nowISO());
    },

    async updateIncome(id: string, input: IncomeInput): Promise<void> {
      const user = await requireMember();
      const existing = getIncomeRow(id, user.householdId);
      if (!existing) throw new StoreError("That income entry no longer exists.");
      if (user.role !== "admin" && existing.user_id !== user.id) {
        throw new StoreError("You can only edit income you added.");
      }
      const amountPaise = checkAmount(input.amountPaise);
      const source = cleanName(input.source, "Source", 80);
      const notes = cleanNotes(input.notes);
      const receivedOn = checkDate(input.receivedOn, "Date");
      let ownerId = existing.user_id;
      if (user.role === "admin" && input.userId && input.userId !== existing.user_id) {
        if (!isHouseholdMember(input.userId, user.householdId)) {
          throw new StoreError("That member is no longer part of this household.");
        }
        ownerId = input.userId;
      }
      db.prepare(
        `UPDATE incomes
         SET user_id = ?, source = ?, amount_paise = ?, notes = ?, received_on = ?
         WHERE id = ? AND household_id = ?`,
      ).run(ownerId, source, amountPaise, notes, receivedOn, id, user.householdId);
    },

    async deleteIncome(id: string): Promise<void> {
      const user = await requireMember();
      const existing = getIncomeRow(id, user.householdId);
      if (!existing) throw new StoreError("That income entry no longer exists.");
      if (user.role !== "admin" && existing.user_id !== user.id) {
        throw new StoreError("You can only delete income you added.");
      }
      db.prepare("DELETE FROM incomes WHERE id = ? AND household_id = ?").run(id, user.householdId);
    },

    // ---------------------------------------------------------------- budgets
    async listBudgets(): Promise<Budget[]> {
      const user = await requireMember();
      const rows = db
        .prepare(
          `SELECT b.id, b.category_id, b.amount_paise,
                  c.name AS category_name, c.icon AS category_icon, c.color AS category_color
           FROM budgets b JOIN categories c ON c.id = b.category_id
           WHERE b.household_id = ? ORDER BY c.name COLLATE NOCASE ASC`,
        )
        .all(user.householdId) as unknown as BudgetRow[];
      return rows.map((row) => ({
        id: row.id,
        categoryId: row.category_id,
        amountPaise: row.amount_paise,
        categoryName: row.category_name,
        categoryIcon: row.category_icon,
        categoryColor: row.category_color,
      }));
    },

    async setBudget(categoryId: string, amountPaise: number): Promise<void> {
      const user = await requireMember();
      const category = getCategoryOrThrow(categoryId, user.householdId);
      checkAmount(amountPaise);
      db.prepare(
        `INSERT INTO budgets (id, household_id, category_id, amount_paise, created_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(household_id, category_id) DO UPDATE SET amount_paise = excluded.amount_paise`,
      ).run(newId(), user.householdId, category.id, amountPaise, nowISO());
    },

    async deleteBudget(id: string): Promise<void> {
      const user = await requireMember();
      const result = db
        .prepare("DELETE FROM budgets WHERE id = ? AND household_id = ?")
        .run(id, user.householdId);
      if (Number(result.changes) === 0) throw new StoreError("That budget no longer exists.");
    },

    // ---------------------------------------------------------------- bills
    async listBills(): Promise<Bill[]> {
      const user = await requireMember();
      const rows = db
        .prepare(
          `SELECT b.id, b.name, b.amount_paise, b.due_day, b.notes, b.category_id,
                  b.last_paid_period, b.last_paid_by, b.created_at,
                  c.name AS category_name, c.icon AS category_icon, c.color AS category_color,
                  p.full_name AS last_paid_by_name
           FROM bills b
           JOIN categories c ON c.id = b.category_id
           LEFT JOIN users p ON p.id = b.last_paid_by
           WHERE b.household_id = ?
           ORDER BY b.due_day ASC, b.name COLLATE NOCASE ASC`,
        )
        .all(user.householdId) as unknown as BillRow[];
      return rows.map((row) => ({
        id: row.id,
        name: row.name,
        amountPaise: row.amount_paise,
        dueDay: row.due_day,
        notes: row.notes,
        categoryId: row.category_id,
        categoryName: row.category_name,
        categoryIcon: row.category_icon,
        categoryColor: row.category_color,
        lastPaidPeriod: row.last_paid_period,
        lastPaidBy: row.last_paid_by,
        lastPaidByName: row.last_paid_by_name,
        createdAt: row.created_at,
      }));
    },

    async createBill(input: BillInput): Promise<void> {
      const user = await requireMember();
      const category = getCategoryOrThrow(input.categoryId, user.householdId);
      const name = cleanName(input.name, "Bill name", 60);
      const amountPaise = checkAmount(input.amountPaise);
      const dueDay = checkDueDay(input.dueDay);
      const notes = cleanNotes(input.notes);
      db.prepare(
        `INSERT INTO bills
           (id, household_id, name, category_id, amount_paise, due_day, notes, last_paid_period, last_paid_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?)`,
      ).run(newId(), user.householdId, name, category.id, amountPaise, dueDay, notes, nowISO());
    },

    async updateBill(id: string, input: BillInput): Promise<void> {
      const user = await requireMember();
      const existing = db
        .prepare("SELECT id FROM bills WHERE id = ? AND household_id = ?")
        .get(id, user.householdId) as { id: string } | undefined;
      if (!existing) throw new StoreError("That bill no longer exists.");
      const category = getCategoryOrThrow(input.categoryId, user.householdId);
      const name = cleanName(input.name, "Bill name", 60);
      const amountPaise = checkAmount(input.amountPaise);
      const dueDay = checkDueDay(input.dueDay);
      const notes = cleanNotes(input.notes);
      db.prepare(
        `UPDATE bills
         SET name = ?, category_id = ?, amount_paise = ?, due_day = ?, notes = ?
         WHERE id = ? AND household_id = ?`,
      ).run(name, category.id, amountPaise, dueDay, notes, id, user.householdId);
    },

    async deleteBill(id: string): Promise<void> {
      const user = await requireMember();
      const result = db
        .prepare("DELETE FROM bills WHERE id = ? AND household_id = ?")
        .run(id, user.householdId);
      if (Number(result.changes) === 0) throw new StoreError("That bill no longer exists.");
    },

    async markBillPaid(billId: string, period: string): Promise<void> {
      const user = await requireMember();
      if (!isValidMonth(period)) throw new StoreError("Invalid billing month.");
      try {
        runInTransaction(() => {
          const bill = db
            .prepare(
              `SELECT id, name, category_id, amount_paise, due_day, notes, last_paid_period
               FROM bills WHERE id = ? AND household_id = ?`,
            )
            .get(billId, user.householdId) as
            | {
                id: string;
                name: string;
                category_id: string;
                amount_paise: number;
                due_day: number;
                notes: string | null;
                last_paid_period: string | null;
              }
            | undefined;
          if (!bill) throw new StoreError("That bill no longer exists.");
          if (bill.last_paid_period === period) {
            throw new StoreError(`This bill is already marked paid for ${monthLabel(period)}.`);
          }
          const spentOn = dueDateFor(period, bill.due_day);
          const now = nowISO();
          db.prepare(
            `INSERT INTO expenses
               (id, household_id, user_id, category_id, amount_paise, description, notes, spent_on, bill_id, bill_period, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          ).run(
            newId(),
            user.householdId,
            user.id,
            bill.category_id,
            bill.amount_paise,
            bill.name,
            bill.notes,
            spentOn,
            bill.id,
            period,
            now,
          );
          db.prepare("UPDATE bills SET last_paid_period = ?, last_paid_by = ? WHERE id = ?").run(
            period,
            user.id,
            bill.id,
          );
        });
      } catch (error) {
        if (sqlErrorCode(error).startsWith("ERR_SQLITE_ERROR") && /UNIQUE/i.test(String(error))) {
          throw new StoreError(`This bill is already marked paid for ${monthLabel(period)}.`);
        }
        throw error;
      }
    },

    async undoBillPaid(billId: string, period: string): Promise<void> {
      const user = await requireMember();
      if (!isValidMonth(period)) throw new StoreError("Invalid billing month.");
      runInTransaction(() => {
        const bill = db
          .prepare("SELECT id, last_paid_period, last_paid_by FROM bills WHERE id = ? AND household_id = ?")
          .get(billId, user.householdId) as
          | { id: string; last_paid_period: string | null; last_paid_by: string | null }
          | undefined;
        if (!bill) throw new StoreError("That bill no longer exists.");
        if (bill.last_paid_period !== period) {
          throw new StoreError("This bill isn't marked paid for that month.");
        }
        if (user.role !== "admin" && bill.last_paid_by !== user.id) {
          throw new StoreError("Only the member who marked this bill paid or an admin can undo it.");
        }
        db.prepare("DELETE FROM expenses WHERE household_id = ? AND bill_id = ? AND bill_period = ?").run(
          user.householdId,
          bill.id,
          period,
        );
        db.prepare("UPDATE bills SET last_paid_period = NULL, last_paid_by = NULL WHERE id = ?").run(
          bill.id,
        );
      });
    },

    async clearHouseholdData(): Promise<void> {
      const admin = await requireAdmin();
      runInTransaction(() => {
        db.prepare("DELETE FROM expenses WHERE household_id = ?").run(admin.householdId);
        db.prepare("DELETE FROM incomes WHERE household_id = ?").run(admin.householdId);
        db.prepare("DELETE FROM budgets WHERE household_id = ?").run(admin.householdId);
        db.prepare("DELETE FROM bills WHERE household_id = ?").run(admin.householdId);
      });
    },

    async seedSampleData(plan: SeedPlan): Promise<void> {
      // Local SQLite writes are synchronous and fast, so the existing
      // per-record methods (and their validation) are reused as-is.
      for (const budget of plan.budgets) {
        await store.setBudget(budget.categoryId, budget.amountPaise);
      }
      for (const income of plan.incomes) {
        await store.createIncome(income);
      }
      for (const expense of plan.expenses) {
        await store.createExpense(expense);
      }
      for (const bill of plan.bills) {
        await store.createBill(bill);
      }
      if (plan.paidBill) {
        const bills = await store.listBills();
        const bill = bills.find((item) => item.name === plan.paidBill!.name);
        if (bill) await store.markBillPaid(bill.id, plan.paidBill.period);
      }
    },
  };
  return store;
}

/** Creates a household for the signed-in local user, seeds default categories, and makes them admin. */
export async function createHouseholdLocal(nameInput: string): Promise<void> {
  const user = await getLocalSessionUser();
  if (!user) throw new StoreError("Please sign in to continue.");
  const name = cleanName(nameInput, "Household name");
  const db = getDb();
  runInTransaction(() => {
    const fresh = db.prepare("SELECT household_id FROM users WHERE id = ?").get(user.id) as
      | { household_id: string | null }
      | undefined;
    if (!fresh) throw new StoreError("Please sign in to continue.");
    if (fresh.household_id) throw new StoreError("You're already part of a household.");
    const id = newId();
    const now = nowISO();
    let code = "";
    for (let attempt = 0; attempt < 10 && !code; attempt++) {
      const candidate = generateInviteCode();
      const taken = db.prepare("SELECT 1 AS ok FROM households WHERE invite_code = ?").get(candidate);
      if (!taken) code = candidate;
    }
    if (!code) throw new StoreError("Could not create an invite code. Please try again.");
    db.prepare("INSERT INTO households (id, name, invite_code, created_at) VALUES (?, ?, ?, ?)").run(
      id,
      name,
      code,
      now,
    );
    db.prepare("UPDATE users SET household_id = ?, role = 'admin' WHERE id = ?").run(id, user.id);
    const insertCategory = db.prepare(
      "INSERT INTO categories (id, household_id, name, icon, color, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    );
    for (const category of DEFAULT_CATEGORIES) {
      insertCategory.run(newId(), id, category.name, category.icon, category.color, now);
    }
  });
}

/** Adds the signed-in local user to the household matching an invite code. */
export async function joinHouseholdLocal(codeInput: string): Promise<void> {
  const user = await getLocalSessionUser();
  if (!user) throw new StoreError("Please sign in to continue.");
  const code = (codeInput ?? "").trim().toUpperCase();
  if (!code) throw new StoreError("Enter an invite code.");
  const db = getDb();
  runInTransaction(() => {
    const fresh = db.prepare("SELECT household_id FROM users WHERE id = ?").get(user.id) as
      | { household_id: string | null }
      | undefined;
    if (!fresh) throw new StoreError("Please sign in to continue.");
    if (fresh.household_id) throw new StoreError("You're already part of a household.");
    const household = db.prepare("SELECT id FROM households WHERE invite_code = ?").get(code) as
      | { id: string }
      | undefined;
    if (!household) {
      throw new StoreError("That invite code doesn't match any household. Check it and try again.");
    }
    db.prepare("UPDATE users SET household_id = ?, role = 'member' WHERE id = ?").run(
      household.id,
      user.id,
    );
  });
}
