import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { randomInt } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

/**
 * Local mode database: a single SQLite file managed by Node's built-in
 * node:sqlite (no native modules to compile). Used whenever Supabase env
 * vars are not configured.
 */

const SCHEMA = `
CREATE TABLE IF NOT EXISTS households (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  invite_code TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  household_id TEXT REFERENCES households(id) ON DELETE SET NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  household_id TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '📦',
  color TEXT NOT NULL DEFAULT '#64748b',
  created_at TEXT NOT NULL,
  UNIQUE (household_id, name)
);

CREATE TABLE IF NOT EXISTS budgets (
  id TEXT PRIMARY KEY,
  household_id TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  created_at TEXT NOT NULL,
  UNIQUE (household_id, category_id)
);

CREATE TABLE IF NOT EXISTS bills (
  id TEXT PRIMARY KEY,
  household_id TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  due_day INTEGER NOT NULL CHECK (due_day BETWEEN 1 AND 31),
  notes TEXT,
  last_paid_period TEXT,
  last_paid_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  household_id TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  description TEXT NOT NULL,
  notes TEXT,
  spent_on TEXT NOT NULL,
  bill_id TEXT REFERENCES bills(id) ON DELETE SET NULL,
  bill_period TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS expenses_household_date ON expenses(household_id, spent_on);
CREATE UNIQUE INDEX IF NOT EXISTS expenses_bill_period_unique
  ON expenses(bill_id, bill_period) WHERE bill_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS incomes (
  id TEXT PRIMARY KEY,
  household_id TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  source TEXT NOT NULL,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  notes TEXT,
  received_on TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS incomes_household_date ON incomes(household_id, received_on);
`;

type GlobalWithDb = typeof globalThis & { __expenseTrackerDb?: DatabaseSync };

export function getDb(): DatabaseSync {
  const g = globalThis as GlobalWithDb;
  if (g.__expenseTrackerDb) return g.__expenseTrackerDb;
  const customPath = process.env.LOCAL_DB_PATH;
  // Avoid passing a dynamic env value to path.resolve: Turbopack's file tracer
  // otherwise treats it as a dynamic filesystem access and traces the whole project.
  const file =
    customPath && path.isAbsolute(customPath)
      ? customPath
      : customPath
        ? `${process.cwd()}${path.sep}${customPath}`
        : path.join(process.cwd(), "data", "expense-tracker.db");
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  db.exec(SCHEMA);
  g.__expenseTrackerDb = db;
  return db;
}

export function nowISO(): string {
  return new Date().toISOString();
}

export function newId(): string {
  return crypto.randomUUID();
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateInviteCode(): string {
  let code = "";
  for (let i = 0; i < 8; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return code;
}

export function runInTransaction<T>(fn: () => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // ignore rollback failures
    }
    throw error;
  }
}
