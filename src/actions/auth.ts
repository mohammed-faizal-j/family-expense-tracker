"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { signInLocal, signOutLocal, signUpLocal } from "@/lib/store/local-auth";
import { createHouseholdLocal, joinHouseholdLocal } from "@/lib/store/local";
import { storeError } from "@/lib/store/types";
import type { ActionResult } from "@/lib/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function friendlyAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) return "Invalid email or password.";
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email address using the link we sent, then sign in.";
  }
  if (lower.includes("already registered") || lower.includes("already been registered")) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (lower.includes("rate limit") || lower.includes("too many")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (lower.includes("unable to validate email") || lower.includes("invalid email")) {
    return "Enter a valid email address.";
  }
  if (lower.includes("password should be")) return message;
  return message || "Something went wrong. Please try again.";
}

export async function signUpAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const fullName = formText(formData, "fullName").trim();
  const email = formText(formData, "email").trim().toLowerCase();
  const password = formText(formData, "password");

  const fieldErrors: Record<string, string> = {};
  if (fullName.length < 2) fieldErrors.fullName = "Enter your name.";
  else if (fullName.length > 80) fieldErrors.fullName = "Name must be at most 80 characters.";
  if (!EMAIL_RE.test(email)) fieldErrors.email = "Enter a valid email address.";
  if (password.length < 8) fieldErrors.password = "Use at least 8 characters.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  let needsEmailConfirm = false;
  try {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      // Send confirmation links to our own /auth/confirm handler, which
      // exchanges them for a session cookie before continuing to onboarding.
      const requestHeaders = await headers();
      const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
      const forwardedProto = requestHeaders.get("x-forwarded-proto");
      const proto =
        forwardedProto ?? (host?.startsWith("localhost") || host?.startsWith("127.") ? "http" : "https");
      const emailRedirectTo = host ? `${proto}://${host}/auth/confirm` : undefined;
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          ...(emailRedirectTo ? { emailRedirectTo } : {}),
        },
      });
      if (error) return { error: friendlyAuthError(error.message) };
      // With email confirmation turned on, Supabase returns a user but no session.
      if (!data.session) needsEmailConfirm = true;
    } else {
      await signUpLocal({ fullName, email, password });
    }
  } catch (error) {
    return { error: storeError(error) };
  }

  if (needsEmailConfirm) return { needsEmailConfirm: true };
  redirect("/onboarding");
}

export async function signInAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const email = formText(formData, "email").trim().toLowerCase();
  const password = formText(formData, "password");

  const fieldErrors: Record<string, string> = {};
  if (!EMAIL_RE.test(email)) fieldErrors.email = "Enter a valid email address.";
  if (!password) fieldErrors.password = "Enter your password.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  try {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: friendlyAuthError(error.message) };
    } else {
      await signInLocal(email, password);
    }
  } catch (error) {
    return { error: storeError(error) };
  }

  const user = await getAuthUser();
  redirect(user?.householdId ? "/dashboard" : "/onboarding");
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } else {
    await signOutLocal();
  }
  redirect("/login");
}

export async function createHouseholdAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const name = formText(formData, "name").trim();
  if (!name) return { fieldErrors: { name: "Give your household a name." } };
  if (name.length > 60) return { fieldErrors: { name: "Keep it under 60 characters." } };

  try {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.rpc("create_household", { p_name: name });
      if (error) return { error: error.message || "Could not create your household." };
    } else {
      await createHouseholdLocal(name);
    }
  } catch (error) {
    return { error: storeError(error) };
  }
  redirect("/dashboard");
}

export async function joinHouseholdAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const code = formText(formData, "code").trim().toUpperCase();
  if (!code) return { fieldErrors: { code: "Enter the invite code." } };

  try {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.rpc("join_household", { p_code: code });
      if (error) return { error: error.message || "Could not join that household." };
    } else {
      await joinHouseholdLocal(code);
    }
  } catch (error) {
    return { error: storeError(error) };
  }
  redirect("/dashboard");
}
