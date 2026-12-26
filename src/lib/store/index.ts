import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import type { HouseholdUser } from "@/lib/types";
import { createLocalStore } from "./local";
import { createSupabaseStore } from "./supabase";
import type { Store } from "./types";

/**
 * The one place that decides which backend powers the app. Local SQLite is
 * used until Supabase env vars are configured; no other module needs to know.
 *
 * Callers that have already run `requireHousehold()` pass that user in so the
 * store does not repeat the session + profile lookup before every query.
 */
export async function createStore(actor?: HouseholdUser): Promise<Store> {
  return isSupabaseConfigured() ? createSupabaseStore(actor) : createLocalStore(actor);
}

export type { Store } from "./types";
