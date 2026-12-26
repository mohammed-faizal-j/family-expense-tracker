import "server-only";
import { cache } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import type { AuthUser, HouseholdUser } from "./types";
import { createSupabaseServerClient, isSupabaseConfigured } from "./supabase/server";
import { getLocalSessionUser } from "./store/local-auth";

/**
 * Auth facade that hides whether we're running against local SQLite or
 * Supabase. Local mode keeps sessions in the SQLite DB behind an httpOnly
 * cookie; Supabase mode uses Supabase Auth cookies managed by @supabase/ssr.
 */

export function isLocalMode(): boolean {
  return !isSupabaseConfigured();
}

function firstRelation<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

interface SupabaseProfileRow {
  full_name: string | null;
  household_id: string | null;
  role: string | null;
  household: { name: string } | { name: string }[] | null;
}

/**
 * Memoized per render pass with React.cache, so the app layout, the page and
 * any other server component on the same request share one session check and
 * one profile lookup. Server Actions are not render passes, so there it runs
 * normally and actions pass the returned user to the store.
 */
export const getAuthUser = cache(async (): Promise<AuthUser | null> => {
  if (!isSupabaseConfigured()) return getLocalSessionUser();

  // Supabase's client reads the clock (session expiry) right after `cookies()`.
  // With Partial Prefetching that read would otherwise run during runtime
  // prerendering and trip Cache Components' unstable-value check, so opt the
  // caller into request-time rendering first (same as the local branch).
  await io();

  const supabase = await createSupabaseServerClient();
  // getClaims() reads the session (refreshing it when near expiry) and
  // verifies the access token locally against the project's cached JWKS when
  // it is signed asymmetrically. Symmetric keys fall back to an Auth server
  // check inside the SDK, so this stays correct for every project.
  const { data: claimsData, error } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  const userId = typeof claims?.sub === "string" ? claims.sub : null;
  if (error || !userId) return null;
  const email = typeof claims?.email === "string" ? claims.email : "";

  const { data } = await supabase
    .from("profiles")
    .select("full_name, household_id, role, household:households(name)")
    .eq("id", userId)
    .maybeSingle();
  const profile = data as unknown as SupabaseProfileRow | null;
  const household = firstRelation(profile?.household);
  return {
    id: userId,
    email,
    fullName: profile?.full_name?.trim() || email.split("@")[0] || "Member",
    householdId: profile?.household_id ?? null,
    role: profile?.role === "admin" ? "admin" : "member",
    householdName: household?.name ?? null,
  };
});

/** For pages and actions that need a signed-in user; sends guests to /login. */
export async function requireUser(): Promise<AuthUser> {
  const user = await getAuthUser();
  if (!user) redirect("/login");
  return user;
}

/** For pages and actions that need a household; sends new users to /onboarding. */
export async function requireHousehold(): Promise<HouseholdUser> {
  const user = await requireUser();
  if (!user.householdId) redirect("/onboarding");
  return { ...user, householdId: user.householdId };
}
