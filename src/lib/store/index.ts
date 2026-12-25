import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { createLocalStore } from "./local";
import { createSupabaseStore } from "./supabase";
import type { Store } from "./types";

/**
 * The one place that decides which backend powers the app. Local SQLite is
 * used until Supabase env vars are configured; no other module needs to know.
 */
export async function createStore(): Promise<Store> {
  return isSupabaseConfigured() ? createSupabaseStore() : createLocalStore();
}

export type { Store } from "./types";
