import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Home, KeyRound, LogOut, Users } from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { CreateHouseholdForm, JoinHouseholdForm } from "@/components/auth/OnboardingForms";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Set up your household",
  description: "Create a new household or join your family with an invite code.",
};

export default function OnboardingPage() {
  return (
    <Suspense fallback={<OnboardingSkeleton />}>
      <OnboardingContent />
    </Suspense>
  );
}

async function OnboardingContent() {
  const user = await requireUser();
  if (user.householdId) redirect("/dashboard");
  const firstName = user.fullName.trim().split(/\s+/)[0] || "there";

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(60%_60%_at_80%_0%,rgba(232,163,61,0.2),transparent_65%),radial-gradient(50%_50%_at_5%_10%,rgba(15,107,79,0.12),transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className="bg-dotted pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />

      <header
        className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-5 sm:px-6"
        style={{ paddingTop: "calc(1.25rem + env(safe-area-inset-top))" }}
      >
        <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Expense Tracker home">
          <span className="grid size-10 place-items-center rounded-2xl bg-[#14382c] font-display text-[25px] font-bold leading-none text-saffron shadow-[0_8px_20px_-8px_rgba(20,56,44,0.55)]">
            ₹
          </span>
          <span className="whitespace-nowrap font-display text-[18px] font-semibold tracking-[-0.02em] text-ink sm:text-[24px]">
            Expense Tracker
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden max-w-[220px] truncate text-xs font-medium text-ink-soft sm:inline">
            {user.email}
          </span>
          <form action={signOutAction}>
            <SubmitButton variant="ghost" size="sm" pendingText="Signing out…">
              <LogOut className="hidden size-4 sm:block" aria-hidden="true" />
              Switch account
            </SubmitButton>
          </form>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 pb-20 pt-6 sm:px-6 sm:pt-10">
        <div className="animate-rise text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-forest/75">
            One last step
          </p>
          <h1 className="mx-auto mt-3 max-w-2xl font-display text-[36px] font-semibold leading-[1.05] tracking-[-0.02em] text-ink sm:text-[48px]">
            Hi {firstName}, let’s get your household set up.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-7 text-ink-soft">
            Start a new household and invite your family later, or join an existing one with the
            invite code a household admin has shared with you.
          </p>
        </div>

        <div className="stagger-in mt-10 grid gap-5 md:grid-cols-2">
          {/* ------------------------------------------------- create */}
          <section className="relative overflow-hidden rounded-[30px] bg-[#14382c] p-6 text-[#fbf6ea] shadow-[0_30px_60px_-40px_rgba(20,56,44,0.7)] sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(232,163,61,0.35),transparent_65%)]"
            />
            <div className="relative">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/10 text-saffron">
                <Home className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-display text-[27px] font-semibold leading-tight tracking-tight">
                Start a new household
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#d7e0d8]/75">
                You’ll be the admin. You can rename the household, share the invite code and manage
                members from Settings later.
              </p>
              <ul className="mt-4 space-y-2 text-[13px] font-medium text-[#d7e0d8]/80">
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-saffron" aria-hidden="true" />
                  11 ready-made spending categories
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-saffron" aria-hidden="true" />
                  Optional sample data to explore the app
                </li>
              </ul>

              <div className="mt-6 rounded-[22px] bg-cream p-5 text-ink">
                <CreateHouseholdForm />
              </div>
            </div>
          </section>

          {/* --------------------------------------------------- join */}
          <section className="flex flex-col rounded-[30px] border border-line bg-cream p-6 shadow-[0_1px_2px_rgba(28,42,36,0.03)] sm:p-7">
            <span className="grid size-12 place-items-center rounded-2xl bg-[#fbf1df] text-[#a56b17]">
              <Users className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-display text-[27px] font-semibold leading-tight tracking-tight text-ink">
              Join your family
            </h2>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              Already have an invite code from your household admin? Enter it here to see the same
              expenses, budgets and bills as everyone else.
            </p>
            <ul className="mt-4 space-y-2 text-[13px] font-medium text-ink-soft">
              <li className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-forest" aria-hidden="true" />
                Your own login — every entry shows who added it
              </li>
              <li className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-forest" aria-hidden="true" />
                Edit or delete your own expenses and income
              </li>
            </ul>

            <div className="mt-6 rounded-[22px] border border-line bg-white p-5">
              <JoinHouseholdForm />
            </div>
            <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-ink-soft">
              <KeyRound className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Invite codes are 8 characters and look like <span className="font-semibold text-ink">K7M2PQXR</span>.
              Ask an admin to regenerate the code if yours has expired.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}

function OnboardingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-20 pt-24 sm:px-6" aria-hidden="true">
      <div className="mx-auto h-4 w-28 rounded-full skeleton" />
      <div className="mx-auto mt-5 h-12 w-full max-w-xl rounded-2xl skeleton" />
      <div className="mx-auto mt-3 h-4 w-80 max-w-full rounded-full skeleton" />
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <div className="h-[430px] rounded-[30px] skeleton" />
        <div className="h-[430px] rounded-[30px] skeleton" />
      </div>
      <span className="sr-only">Loading onboarding…</span>
    </div>
  );
}
