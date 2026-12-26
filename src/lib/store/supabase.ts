import "server-only";
import { getAuthUser } from "@/lib/auth";
import { isValidISODate, isValidMonth, monthLabel } from "@/lib/dates";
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
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { StoreError, type SeedPlan, type Store } from "./types";

/**
 * Supabase implementation of the store. Tables and RLS live in
 * `supabase/schema.sql`; the database itself enforces household isolation,
 * ownership rules for expenses/income, and admin-only household management.
 * The adapter mirrors the local store's checks to return friendly errors.
 */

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
  created_at: string;
}

interface CategoryRow {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface NamedRow {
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
  category: NamedRow | NamedRow[] | null;
  user: { full_name: string } | { full_name: string }[] | null;
}

interface IncomeRow {
  id: string;
  amount_paise: number;
  source: string;
  notes: string | null;
  received_on: string;
  user_id: string;
  created_at: string;
  user: { full_name: string } | { full_name: string }[] | null;
}

interface ExpenseMeta {
  id: string;
  user_id: string;
  bill_id: string | null;
  bill_period: string | null;
}

interface IncomeMeta {
  id: string;
  user_id: string;
}

interface BudgetRow {
  id: string;
  category_id: string;
  amount_paise: number;
  category: NamedRow | NamedRow[] | null;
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
  created_at: string;
  category: NamedRow | NamedRow[] | null;
  payer: { full_name: string } | { full_name: string }[] | null;
}

function firstRelation<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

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

export async function createSupabaseStore(actor?: HouseholdUser): Promise<Store> {
  const supabase = await createSupabaseServerClient();
  // Actions pass the household user they already loaded; pages pass the one
  // from `requireHousehold()`. The fallback is memoized by React.cache during
  // a render, so this store never adds its own auth round trip.
  let cachedActor: AuthUser | undefined = actor;

  async function loadActor(): Promise<AuthUser> {
    if (cachedActor) return cachedActor;
    const user = await getAuthUser();
    if (!user) throw new StoreError("Please sign in to continue.");
    cachedActor = user;
    return user;
  }

  async function requireMember(): Promise<HouseholdUser> {
    const user = await loadActor();
    if (!user.householdId) throw new StoreError("Join or create a household first.");
    return { ...user, householdId: user.householdId };
  }

  async function requireAdmin(): Promise<HouseholdUser> {
    const user = await requireMember();
    if (user.role !== "admin") throw new StoreError("Only a household admin can do that.");
    return user;
  }

  async function isHouseholdMember(userId: string, householdId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", userId)
      .eq("household_id", householdId)
      .maybeSingle();
    if (error) throw new StoreError(error.message || "Could not verify that member.");
    return Boolean(data);
  }

  async function fetchCategory(categoryId: string, householdId: string): Promise<CategoryRow | null> {
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, icon, color")
      .eq("id", categoryId)
      .eq("household_id", householdId)
      .maybeSingle();
    if (error) throw new StoreError(error.message || "Could not load that category.");
    return (data as unknown as CategoryRow | null) ?? null;
  }

  async function getCategoryOrThrow(categoryId: string, householdId: string): Promise<CategoryRow> {
    const category = await fetchCategory(categoryId, householdId);
    if (!category) throw new StoreError("That category no longer exists.");
    return category;
  }

  const EXPENSE_SELECT =
    "id, amount_paise, description, notes, spent_on, category_id, user_id, bill_id, bill_period, created_at, " +
    "category:categories(name, icon, color), user:profiles(full_name)";

  const INCOME_SELECT =
    "id, amount_paise, source, notes, received_on, user_id, created_at, user:profiles(full_name)";

  const BILL_SELECT =
    "id, name, amount_paise, due_day, notes, category_id, last_paid_period, last_paid_by, created_at, " +
    "category:categories(name, icon, color), payer:profiles(full_name)";

  function mapExpense(row: ExpenseRow): Expense {
    const category = firstRelation(row.category);
    const user = firstRelation(row.user);
    return {
      id: row.id,
      amountPaise: Number(row.amount_paise),
      description: row.description,
      notes: row.notes,
      spentOn: row.spent_on,
      categoryId: row.category_id,
      categoryName: category?.name ?? "Uncategorised",
      categoryIcon: category?.icon ?? "📦",
      categoryColor: category?.color ?? "#64748b",
      userId: row.user_id,
      userName: user?.full_name ?? "Former member",
      billId: row.bill_id,
      billPeriod: row.bill_period,
      createdAt: row.created_at,
    };
  }

  function mapIncome(row: IncomeRow): Income {
    const user = firstRelation(row.user);
    return {
      id: row.id,
      amountPaise: Number(row.amount_paise),
      source: row.source,
      notes: row.notes,
      receivedOn: row.received_on,
      userId: row.user_id,
      userName: user?.full_name ?? "Former member",
      createdAt: row.created_at,
    };
  }

  function mapBill(row: BillRow): Bill {
    const category = firstRelation(row.category);
    const payer = firstRelation(row.payer);
    return {
      id: row.id,
      name: row.name,
      amountPaise: Number(row.amount_paise),
      dueDay: row.due_day,
      notes: row.notes,
      categoryId: row.category_id,
      categoryName: category?.name ?? "Uncategorised",
      categoryIcon: category?.icon ?? "📦",
      categoryColor: category?.color ?? "#64748b",
      lastPaidPeriod: row.last_paid_period,
      lastPaidBy: row.last_paid_by,
      lastPaidByName: payer?.full_name ?? null,
      createdAt: row.created_at,
    };
  }

  async function fetchExpenseMeta(id: string, householdId: string): Promise<ExpenseMeta | null> {
    const { data, error } = await supabase
      .from("expenses")
      .select("id, user_id, bill_id, bill_period")
      .eq("id", id)
      .eq("household_id", householdId)
      .maybeSingle();
    if (error) throw new StoreError(error.message || "Could not load that expense.");
    return (data as unknown as ExpenseMeta | null) ?? null;
  }

  async function fetchIncomeMeta(id: string, householdId: string): Promise<IncomeMeta | null> {
    const { data, error } = await supabase
      .from("incomes")
      .select("id, user_id")
      .eq("id", id)
      .eq("household_id", householdId)
      .maybeSingle();
    if (error) throw new StoreError(error.message || "Could not load that income entry.");
    return (data as unknown as IncomeMeta | null) ?? null;
  }

  return {
    // ---------------------------------------------------------------- household
    async getHousehold(): Promise<Household> {
      const user = await requireMember();
      const { data, error } = await supabase
        .from("households")
        .select("id, name, invite_code, created_at")
        .eq("id", user.householdId)
        .maybeSingle();
      if (error) throw new StoreError(error.message || "Could not load your household.");
      if (!data) throw new StoreError("Household not found.");
      const row = data as unknown as HouseholdRow;
      return { id: row.id, name: row.name, inviteCode: row.invite_code, createdAt: row.created_at };
    },

    async updateHouseholdName(nameInput: string): Promise<void> {
      const admin = await requireAdmin();
      const name = cleanName(nameInput, "Household name");
      const { data, error } = await supabase
        .from("households")
        .update({ name })
        .eq("id", admin.householdId)
        .select("id")
        .maybeSingle();
      if (error) throw new StoreError(error.message || "Could not rename the household.");
      if (!data) throw new StoreError("Only a household admin can do that.");
    },

    async regenerateInviteCode(): Promise<string> {
      const { data, error } = await supabase.rpc("regenerate_invite_code");
      if (error) throw new StoreError(error.message || "Could not create a new invite code.");
      return String(data ?? "");
    },

    async listMembers(): Promise<Member[]> {
      const user = await requireMember();
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, role, created_at")
        .eq("household_id", user.householdId)
        .order("role", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw new StoreError(error.message || "Could not load household members.");
      const rows = (data ?? []) as unknown as MemberRow[];
      return rows.map((row) => ({
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        role: row.role === "admin" ? "admin" : "member",
        joinedAt: row.created_at,
      }));
    },

    async setMemberRole(memberId: string, role: Role): Promise<void> {
      await requireAdmin();
      if (role !== "admin" && role !== "member") throw new StoreError("Invalid role.");
      const { error } = await supabase.rpc("set_member_role", {
        p_member: memberId,
        p_role: role,
      });
      if (error) throw new StoreError(error.message || "Could not change that member's role.");
    },

    async removeMember(memberId: string): Promise<void> {
      await requireAdmin();
      const { error } = await supabase.rpc("remove_member", { p_member: memberId });
      if (error) throw new StoreError(error.message || "Could not remove that member.");
    },

    async updateProfile(fullNameInput: string): Promise<void> {
      const user = await loadActor();
      const fullName = cleanName(fullNameInput, "Name", 80);
      const { data, error } = await supabase
        .from("profiles")
        .update({ full_name: fullName })
        .eq("id", user.id)
        .select("id")
        .maybeSingle();
      if (error) throw new StoreError(error.message || "Could not update your profile.");
      if (!data) throw new StoreError("Could not update your profile.");
    },

    // ---------------------------------------------------------------- categories
    async listCategories(): Promise<Category[]> {
      const user = await requireMember();
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, icon, color")
        .eq("household_id", user.householdId)
        .order("created_at", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw new StoreError(error.message || "Could not load categories.");
      const rows = (data ?? []) as unknown as CategoryRow[];
      return rows.map((row) => ({ id: row.id, name: row.name, icon: row.icon, color: row.color }));
    },

    async createCategory(input: CategoryInput): Promise<void> {
      const user = await requireMember();
      const name = cleanName(input.name, "Category name", 30);
      const icon = cleanName(input.icon, "Icon", 8);
      const color = /^#[0-9a-fA-F]{6}$/.test(input.color) ? input.color : "#64748b";
      // The case-insensitive unique index on (household_id, lower(name))
      // catches duplicates in the same round trip as the insert.
      const { error } = await supabase.from("categories").insert({
        household_id: user.householdId,
        name,
        icon,
        color,
      });
      if (error) {
        if (error.code === "23505") throw new StoreError(`A category called "${name}" already exists.`);
        throw new StoreError(error.message || "Could not add that category.");
      }
    },

    async updateCategory(id: string, input: CategoryInput): Promise<void> {
      const user = await requireMember();
      const name = cleanName(input.name, "Category name", 30);
      const icon = cleanName(input.icon, "Icon", 8);
      const color = /^#[0-9a-fA-F]{6}$/.test(input.color) ? input.color : "#64748b";
      const { data, error } = await supabase
        .from("categories")
        .update({ name, icon, color })
        .eq("id", id)
        .eq("household_id", user.householdId)
        .select("id")
        .maybeSingle();
      if (error) {
        if (error.code === "23505") throw new StoreError(`A category called "${name}" already exists.`);
        throw new StoreError(error.message || "Could not update that category.");
      }
      if (!data) throw new StoreError("That category no longer exists.");
    },

    async deleteCategory(id: string): Promise<void> {
      const user = await requireMember();
      const [expenseRes, billRes] = await Promise.all([
        supabase
          .from("expenses")
          .select("id", { count: "exact", head: true })
          .eq("category_id", id)
          .eq("household_id", user.householdId),
        supabase
          .from("bills")
          .select("id", { count: "exact", head: true })
          .eq("category_id", id)
          .eq("household_id", user.householdId),
      ]);
      if (expenseRes.error) throw new StoreError(expenseRes.error.message || "Could not check category usage.");
      if (billRes.error) throw new StoreError(billRes.error.message || "Could not check category usage.");
      const expenseCount = expenseRes.count ?? 0;
      const billCount = billRes.count ?? 0;
      const used: string[] = [];
      if (expenseCount > 0) used.push(`${expenseCount} expense${expenseCount === 1 ? "" : "s"}`);
      if (billCount > 0) used.push(`${billCount} bill${billCount === 1 ? "" : "s"}`);
      if (used.length > 0) {
        throw new StoreError(
          `This category is still used by ${used.join(" and ")}. Move or delete them before removing it.`,
        );
      }
      const { data, error } = await supabase
        .from("categories")
        .delete()
        .eq("id", id)
        .eq("household_id", user.householdId)
        .select("id")
        .maybeSingle();
      if (error) throw new StoreError(error.message || "Could not delete that category.");
      if (!data) throw new StoreError("That category no longer exists.");
    },

    // ---------------------------------------------------------------- expenses
    async listExpenses(range: DateRange = {}): Promise<Expense[]> {
      const user = await requireMember();
      let query = supabase
        .from("expenses")
        .select(EXPENSE_SELECT)
        .eq("household_id", user.householdId);
      if (range.from) query = query.gte("spent_on", range.from);
      if (range.to) query = query.lte("spent_on", range.to);
      const { data, error } = await query
        .order("spent_on", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw new StoreError(error.message || "Could not load expenses.");
      const rows = (data ?? []) as unknown as ExpenseRow[];
      return rows.map(mapExpense);
    },

    async createExpense(input: ExpenseInput): Promise<void> {
      const user = await requireMember();
      const amountPaise = checkAmount(input.amountPaise);
      const description = cleanName(input.description, "Description", 80);
      const notes = cleanNotes(input.notes);
      const spentOn = checkDate(input.spentOn, "Date");
      let ownerId = user.id;
      let ownerCheck: Promise<boolean> = Promise.resolve(true);
      if (user.role === "admin" && input.userId) {
        ownerId = input.userId;
        if (ownerId !== user.id) ownerCheck = isHouseholdMember(ownerId, user.householdId);
      }
      // Category and owner checks are independent; run them together.
      const [category, ownerOk] = await Promise.all([
        getCategoryOrThrow(input.categoryId, user.householdId),
        ownerCheck,
      ]);
      if (!ownerOk) throw new StoreError("That member is no longer part of this household.");
      const { error } = await supabase.from("expenses").insert({
        household_id: user.householdId,
        user_id: ownerId,
        category_id: category.id,
        amount_paise: amountPaise,
        description,
        notes,
        spent_on: spentOn,
      });
      if (error) throw new StoreError(error.message || "Could not save that expense.");
    },

    async updateExpense(id: string, input: ExpenseInput): Promise<void> {
      const user = await requireMember();
      const amountPaise = checkAmount(input.amountPaise);
      const description = cleanName(input.description, "Description", 80);
      const notes = cleanNotes(input.notes);
      const spentOn = checkDate(input.spentOn, "Date");
      const requestedOwner = user.role === "admin" ? input.userId || null : null;
      const ownerCheck =
        requestedOwner && requestedOwner !== user.id
          ? isHouseholdMember(requestedOwner, user.householdId)
          : Promise.resolve(true);
      // The existing row, its new category and (when an admin reassigns the
      // expense) the new owner are fetched in one parallel wave.
      const [existing, category, ownerOk] = await Promise.all([
        fetchExpenseMeta(id, user.householdId),
        fetchCategory(input.categoryId, user.householdId),
        ownerCheck,
      ]);
      if (!existing) throw new StoreError("That expense no longer exists.");
      if (user.role !== "admin" && existing.user_id !== user.id) {
        throw new StoreError("You can only edit expenses you added.");
      }
      if (!category) throw new StoreError("That category no longer exists.");
      let ownerId = existing.user_id;
      if (requestedOwner && requestedOwner !== existing.user_id) {
        if (!ownerOk) throw new StoreError("That member is no longer part of this household.");
        ownerId = requestedOwner;
      }
      const { error } = await supabase
        .from("expenses")
        .update({
          user_id: ownerId,
          category_id: category.id,
          amount_paise: amountPaise,
          description,
          notes,
          spent_on: spentOn,
        })
        .eq("id", id)
        .eq("household_id", user.householdId);
      if (error) throw new StoreError(error.message || "Could not update that expense.");
    },

    async deleteExpense(id: string): Promise<void> {
      const user = await requireMember();
      // RLS only lets the owner or an admin delete the row, and the deleted
      // row comes back in the same request so bill-linked expenses can be
      // unlinked straight away. A miss is diagnosed with one follow-up read.
      const { data, error } = await supabase
        .from("expenses")
        .delete()
        .eq("id", id)
        .eq("household_id", user.householdId)
        .select("id, bill_id, bill_period")
        .maybeSingle();
      if (error) throw new StoreError(error.message || "Could not delete that expense.");
      if (!data) {
        const existing = await fetchExpenseMeta(id, user.householdId);
        if (!existing) throw new StoreError("That expense no longer exists.");
        throw new StoreError("You can only delete expenses you added.");
      }
      const deleted = data as unknown as Pick<ExpenseMeta, "bill_id" | "bill_period">;
      // A bill-linked expense is the record of a bill being paid; removing it
      // frees the bill so it can be marked paid again.
      if (deleted.bill_id && deleted.bill_period) {
        const { error: billError } = await supabase
          .from("bills")
          .update({ last_paid_period: null, last_paid_by: null })
          .eq("id", deleted.bill_id)
          .eq("household_id", user.householdId)
          .eq("last_paid_period", deleted.bill_period);
        if (billError) throw new StoreError(billError.message || "Could not update the linked bill.");
      }
    },

    // ---------------------------------------------------------------- income
    async listIncomes(range: DateRange = {}): Promise<Income[]> {
      const user = await requireMember();
      let query = supabase
        .from("incomes")
        .select(INCOME_SELECT)
        .eq("household_id", user.householdId);
      if (range.from) query = query.gte("received_on", range.from);
      if (range.to) query = query.lte("received_on", range.to);
      const { data, error } = await query
        .order("received_on", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw new StoreError(error.message || "Could not load income.");
      const rows = (data ?? []) as unknown as IncomeRow[];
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
        ownerId = input.userId;
        if (ownerId !== user.id && !(await isHouseholdMember(ownerId, user.householdId))) {
          throw new StoreError("That member is no longer part of this household.");
        }
      }
      const { error } = await supabase.from("incomes").insert({
        household_id: user.householdId,
        user_id: ownerId,
        source,
        amount_paise: amountPaise,
        notes,
        received_on: receivedOn,
      });
      if (error) throw new StoreError(error.message || "Could not save that income entry.");
    },

    async updateIncome(id: string, input: IncomeInput): Promise<void> {
      const user = await requireMember();
      const amountPaise = checkAmount(input.amountPaise);
      const source = cleanName(input.source, "Source", 80);
      const notes = cleanNotes(input.notes);
      const receivedOn = checkDate(input.receivedOn, "Date");
      const requestedOwner = user.role === "admin" ? input.userId || null : null;
      const ownerCheck =
        requestedOwner && requestedOwner !== user.id
          ? isHouseholdMember(requestedOwner, user.householdId)
          : Promise.resolve(true);
      const [existing, ownerOk] = await Promise.all([
        fetchIncomeMeta(id, user.householdId),
        ownerCheck,
      ]);
      if (!existing) throw new StoreError("That income entry no longer exists.");
      if (user.role !== "admin" && existing.user_id !== user.id) {
        throw new StoreError("You can only edit income you added.");
      }
      let ownerId = existing.user_id;
      if (requestedOwner && requestedOwner !== existing.user_id) {
        if (!ownerOk) throw new StoreError("That member is no longer part of this household.");
        ownerId = requestedOwner;
      }
      const { error } = await supabase
        .from("incomes")
        .update({
          user_id: ownerId,
          source,
          amount_paise: amountPaise,
          notes,
          received_on: receivedOn,
        })
        .eq("id", id)
        .eq("household_id", user.householdId);
      if (error) throw new StoreError(error.message || "Could not update that income entry.");
    },

    async deleteIncome(id: string): Promise<void> {
      const user = await requireMember();
      // Owner-or-admin is enforced by RLS in this single round trip; only a
      // miss needs a follow-up read to tell "gone" from "not yours".
      const { data, error } = await supabase
        .from("incomes")
        .delete()
        .eq("id", id)
        .eq("household_id", user.householdId)
        .select("id")
        .maybeSingle();
      if (error) throw new StoreError(error.message || "Could not delete that income entry.");
      if (!data) {
        const existing = await fetchIncomeMeta(id, user.householdId);
        if (!existing) throw new StoreError("That income entry no longer exists.");
        throw new StoreError("You can only delete income you added.");
      }
    },

    // ---------------------------------------------------------------- budgets
    async listBudgets(): Promise<Budget[]> {
      const user = await requireMember();
      const { data, error } = await supabase
        .from("budgets")
        .select("id, category_id, amount_paise, category:categories(name, icon, color)")
        .eq("household_id", user.householdId);
      if (error) throw new StoreError(error.message || "Could not load budgets.");
      const rows = (data ?? []) as unknown as BudgetRow[];
      return rows.map((row) => {
        const category = firstRelation(row.category);
        return {
          id: row.id,
          categoryId: row.category_id,
          amountPaise: Number(row.amount_paise),
          categoryName: category?.name ?? "Uncategorised",
          categoryIcon: category?.icon ?? "📦",
          categoryColor: category?.color ?? "#64748b",
        };
      });
    },

    async setBudget(categoryId: string, amountPaise: number): Promise<void> {
      const user = await requireMember();
      const category = await getCategoryOrThrow(categoryId, user.householdId);
      checkAmount(amountPaise);
      const { error } = await supabase.from("budgets").upsert(
        {
          household_id: user.householdId,
          category_id: category.id,
          amount_paise: amountPaise,
        },
        { onConflict: "household_id,category_id" },
      );
      if (error) throw new StoreError(error.message || "Could not save that budget.");
    },

    async deleteBudget(id: string): Promise<void> {
      const user = await requireMember();
      const { data, error } = await supabase
        .from("budgets")
        .delete()
        .eq("id", id)
        .eq("household_id", user.householdId)
        .select("id")
        .maybeSingle();
      if (error) throw new StoreError(error.message || "Could not delete that budget.");
      if (!data) throw new StoreError("That budget no longer exists.");
    },

    // ---------------------------------------------------------------- bills
    async listBills(): Promise<Bill[]> {
      const user = await requireMember();
      const { data, error } = await supabase
        .from("bills")
        .select(BILL_SELECT)
        .eq("household_id", user.householdId)
        .order("due_day", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw new StoreError(error.message || "Could not load bills.");
      const rows = (data ?? []) as unknown as BillRow[];
      return rows.map(mapBill);
    },

    async createBill(input: BillInput): Promise<void> {
      const user = await requireMember();
      const name = cleanName(input.name, "Bill name", 60);
      const amountPaise = checkAmount(input.amountPaise);
      const dueDay = checkDueDay(input.dueDay);
      const notes = cleanNotes(input.notes);
      const category = await getCategoryOrThrow(input.categoryId, user.householdId);
      const { error } = await supabase.from("bills").insert({
        household_id: user.householdId,
        name,
        category_id: category.id,
        amount_paise: amountPaise,
        due_day: dueDay,
        notes,
      });
      if (error) throw new StoreError(error.message || "Could not save that bill.");
    },

    async updateBill(id: string, input: BillInput): Promise<void> {
      const user = await requireMember();
      const name = cleanName(input.name, "Bill name", 60);
      const amountPaise = checkAmount(input.amountPaise);
      const dueDay = checkDueDay(input.dueDay);
      const notes = cleanNotes(input.notes);
      // Check that the bill still exists while loading its new category.
      const [existingRes, category] = await Promise.all([
        supabase
          .from("bills")
          .select("id")
          .eq("id", id)
          .eq("household_id", user.householdId)
          .maybeSingle(),
        fetchCategory(input.categoryId, user.householdId),
      ]);
      if (existingRes.error) throw new StoreError(existingRes.error.message || "Could not load that bill.");
      if (!existingRes.data) throw new StoreError("That bill no longer exists.");
      if (!category) throw new StoreError("That category no longer exists.");
      const { error } = await supabase
        .from("bills")
        .update({
          name,
          category_id: category.id,
          amount_paise: amountPaise,
          due_day: dueDay,
          notes,
        })
        .eq("id", id)
        .eq("household_id", user.householdId);
      if (error) throw new StoreError(error.message || "Could not update that bill.");
    },

    async deleteBill(id: string): Promise<void> {
      const user = await requireMember();
      const { data, error } = await supabase
        .from("bills")
        .delete()
        .eq("id", id)
        .eq("household_id", user.householdId)
        .select("id")
        .maybeSingle();
      if (error) throw new StoreError(error.message || "Could not delete that bill.");
      if (!data) throw new StoreError("That bill no longer exists.");
    },

    async markBillPaid(billId: string, period: string): Promise<void> {
      await requireMember();
      if (!isValidMonth(period)) throw new StoreError("Invalid billing month.");
      const { error } = await supabase.rpc("mark_bill_paid", {
        p_bill_id: billId,
        p_period: period,
      });
      if (error) {
        if (error.code === "23505") {
          throw new StoreError(`This bill is already marked paid for ${monthLabel(period)}.`);
        }
        throw new StoreError(error.message || "Could not mark that bill paid.");
      }
    },

    async undoBillPaid(billId: string, period: string): Promise<void> {
      await requireMember();
      if (!isValidMonth(period)) throw new StoreError("Invalid billing month.");
      const { error } = await supabase.rpc("undo_bill_paid", {
        p_bill_id: billId,
        p_period: period,
      });
      if (error) throw new StoreError(error.message || "Could not undo that bill payment.");
    },

    async clearHouseholdData(): Promise<void> {
      await requireAdmin();
      const { error } = await supabase.rpc("clear_household_data");
      if (error) throw new StoreError(error.message || "Could not clear household data.");
    },

    async seedSampleData(plan: SeedPlan): Promise<void> {
      const user = await requireMember();

      // Load the household's categories and members once so every planned
      // record can be checked and attributed without extra round trips.
      const [categoryRes, memberRes] = await Promise.all([
        supabase.from("categories").select("id").eq("household_id", user.householdId),
        supabase.from("profiles").select("id").eq("household_id", user.householdId),
      ]);
      if (categoryRes.error) throw new StoreError(categoryRes.error.message || "Could not load categories.");
      if (memberRes.error) throw new StoreError(memberRes.error.message || "Could not load household members.");
      const categoryIds = new Set((categoryRes.data ?? []).map((row) => (row as { id: string }).id));
      const memberIds = new Set((memberRes.data ?? []).map((row) => (row as { id: string }).id));

      const requireCategory = (categoryId: string): string => {
        if (!categoryIds.has(categoryId)) throw new StoreError("That category no longer exists.");
        return categoryId;
      };
      const ownerFor = (requested: string): string => {
        if (user.role !== "admin" || !requested) return user.id;
        if (!memberIds.has(requested)) throw new StoreError("That member is no longer part of this household.");
        return requested;
      };

      const budgetRows = plan.budgets.map((budget) => ({
        household_id: user.householdId,
        category_id: requireCategory(budget.categoryId),
        amount_paise: checkAmount(budget.amountPaise),
      }));
      const incomeRows = plan.incomes.map((income) => ({
        household_id: user.householdId,
        user_id: ownerFor(income.userId),
        source: cleanName(income.source, "Source", 80),
        amount_paise: checkAmount(income.amountPaise),
        notes: cleanNotes(income.notes),
        received_on: checkDate(income.receivedOn, "Date"),
      }));
      const billRows = plan.bills.map((bill) => ({
        household_id: user.householdId,
        name: cleanName(bill.name, "Bill name", 60),
        category_id: requireCategory(bill.categoryId),
        amount_paise: checkAmount(bill.amountPaise),
        due_day: checkDueDay(bill.dueDay),
        notes: cleanNotes(bill.notes),
      }));
      const expenseRows = plan.expenses.map((expense) => ({
        household_id: user.householdId,
        user_id: ownerFor(expense.userId),
        category_id: requireCategory(expense.categoryId),
        amount_paise: checkAmount(expense.amountPaise),
        description: cleanName(expense.description, "Description", 80),
        notes: cleanNotes(expense.notes),
        spent_on: checkDate(expense.spentOn, "Date"),
      }));

      // One batch request per table, all sent together: only marking the
      // sample bill paid has to wait for the inserted bill ids.
      const [budgetError, incomeError, billResult, expenseError] = await Promise.all([
        budgetRows.length > 0
          ? supabase
              .from("budgets")
              .upsert(budgetRows, { onConflict: "household_id,category_id" })
              .then(({ error }) => error?.message ?? null)
          : null,
        incomeRows.length > 0
          ? supabase
              .from("incomes")
              .insert(incomeRows)
              .then(({ error }) => error?.message ?? null)
          : null,
        billRows.length > 0
          ? supabase
              .from("bills")
              .insert(billRows)
              .select("id, name")
              .then(({ data, error }) => ({
                error: error?.message ?? null,
                bills: (data ?? []) as Array<{ id: string; name: string }>,
              }))
          : { error: null, bills: [] as Array<{ id: string; name: string }> },
        expenseRows.length > 0
          ? supabase
              .from("expenses")
              .insert(expenseRows)
              .then(({ error }) => error?.message ?? null)
          : null,
      ]);
      if (budgetError) throw new StoreError(budgetError || "Could not save sample budgets.");
      if (incomeError) throw new StoreError(incomeError || "Could not save sample income.");
      if (billResult.error) throw new StoreError(billResult.error || "Could not save sample bills.");
      if (expenseError) throw new StoreError(expenseError || "Could not save sample expenses.");
      const paidBill = plan.paidBill;
      if (paidBill) {
        const bill = billResult.bills.find((row) => row.name === paidBill.name);
        if (bill) {
          const { error } = await supabase.rpc("mark_bill_paid", {
            p_bill_id: bill.id,
            p_period: paidBill.period,
          });
          if (error) throw new StoreError(error.message || "Could not mark the sample bill paid.");
        }
      }
    },
  };
}
