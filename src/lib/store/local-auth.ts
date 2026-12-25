import "server-only";
import { randomBytes, createHash, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { io } from "next/cache";
import type { AuthUser, Role } from "@/lib/types";
import { getDb, newId, nowISO } from "./local-db";
import { StoreError } from "./types";

export const SESSION_COOKIE = "expense_tracker_session";
const SESSION_DAYS = 30;

interface SessionRow {
  id: string;
  email: string;
  full_name: string;
  household_id: string | null;
  role: string;
  household_name: string | null;
  expires_at: string;
}

interface UserRow {
  id: string;
  email: string;
  full_name: string;
  household_id: string | null;
  role: string;
  household_name: string | null;
  password_hash: string;
}

function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function passwordHash(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString("hex");
}

function toAuthUser(row: Omit<SessionRow, "expires_at">): AuthUser {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    householdId: row.household_id,
    role: row.role === "admin" ? "admin" : "member",
    householdName: row.household_name,
  };
}

async function setSessionCookie(userId: string): Promise<void> {
  const db = getDb();
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(nowISO());
  db.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
  ).run(tokenHash(token), userId, expires.toISOString(), nowISO());
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // Local mode is served over plain http on localhost/LAN, so the cookie
    // must not be Secure. Deployments on Supabase use Supabase's own cookies.
    secure: false,
    path: "/",
    expires,
  });
}

export async function getLocalSessionUser(): Promise<AuthUser | null> {
  // Session lookup, expiry checks and the SQLite read below are synchronous
  // and time-dependent. `io()` opts this render out of prerendering so they
  // always run at request time (resolves immediately in Server Actions).
  await io();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = getDb();
  const hash = tokenHash(token);
  const row = db
    .prepare(
      `SELECT s.expires_at, u.id, u.email, u.full_name, u.household_id, u.role, h.name AS household_name
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN households h ON h.id = u.household_id
       WHERE s.token_hash = ?`,
    )
    .get(hash) as SessionRow | undefined;
  if (!row) return null;
  if (row.expires_at <= nowISO()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hash);
    return null;
  }
  return toAuthUser(row);
}

export async function signUpLocal(input: { fullName: string; email: string; password: string }): Promise<void> {
  const db = getDb();
  const email = input.email.trim().toLowerCase();
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    throw new StoreError("An account with this email already exists. Try signing in instead.");
  }
  const id = newId();
  const salt = randomBytes(16).toString("hex");
  db.prepare(
    "INSERT INTO users (id, email, full_name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
  ).run(id, email, input.fullName.trim(), `${salt}:${passwordHash(input.password, salt)}`, nowISO());
  await setSessionCookie(id);
}

export async function signInLocal(emailInput: string, password: string): Promise<void> {
  const db = getDb();
  const email = emailInput.trim().toLowerCase();
  const row = db
    .prepare("SELECT id, email, full_name, household_id, role, password_hash FROM users WHERE email = ?")
    .get(email) as Omit<UserRow, "household_name"> | undefined;
  if (!row) throw new StoreError("Invalid email or password.");
  const [salt, expected] = row.password_hash.split(":");
  const actual = passwordHash(password, salt ?? "");
  const a = Buffer.from(actual, "hex");
  const b = Buffer.from(expected ?? "", "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new StoreError("Invalid email or password.");
  }
  await setSessionCookie(row.id);
}

export async function signOutLocal(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    getDb().prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash(token));
  }
  cookieStore.delete(SESSION_COOKIE);
}

export type { Role };
