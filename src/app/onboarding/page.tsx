import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Check, Home, KeyRound, LogOut, Users } from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { AuthNav, TitleHighlight } from "@/components/auth/AuthShell";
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
    <div className="relative min-h-dvh overflow-x-clip bg-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[560px] bg-[radial-gradient(60%_60%_at_80%_0%,rgba(195, 199, 206,0.2),transparent_65%),radial-gradient(50%_50%_at_5%_10%,rgba(210, 213, 218,0.12),transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className="bg-dotted pointer-events-none absolute inset-x-0 top-0 -z-0 h-[560px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />

      <div className="relative">
        <AuthNav>
          <span className="hidden max-w-[200px] truncate text-xs font-medium text-ink-soft md:inline">
            {user.email}
          </span>
          <form action={signOutAction}>
            <SubmitButton
              variant="ghost"
              size="sm"
              pendingText="Signing out…"
              className="rounded-full"
            >
              <LogOut className="hidden size-4 sm:block" aria-hidden="true" />
              Switch account
            </SubmitButton>
          </form>
        </AuthNav>

        <main className="mx-auto w-full max-w-[1080px] px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
          <div className="animate-rise text-center">
            <p className="inline-flex items-center justify-center gap-2.5 text-[13px] font-bold text-[#d2d5da]">
              <span className="h-px w-6 bg-[#d2d5da]/45" aria-hidden="true" />
              One last step
              <span className="h-px w-6 bg-[#d2d5da]/45" aria-hidden="true" />
            </p>
            <h1 className="mx-auto mt-4 max-w-3xl font-display text-[34px] font-semibold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[46px] lg:text-[52px]">
              Hi {firstName}, let’s get your{" "}
              <TitleHighlight>household</TitleHighlight> set up.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-ink-soft">
              Start a new household and invite your family later, or join an existing one with the
              invite code a household admin has shared with you.
            </p>
          </div>

          <div className="stagger-in mt-10 grid gap-4 md:grid-cols-2 sm:mt-12 sm:gap-5">
            {/* ------------------------------------------------- create */}
            <section className="relative overflow-hidden rounded-[32px] bg-[#111214] p-5 text-[#eff0f2] shadow-[0_34px_70px_-44px_rgba(0,0,0,0.9)] sm:rounded-[36px] sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-[radial-gradient(circle,rgba(195, 199, 206,0.32),transparent_66%)]"
              />
              <div className="relative">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl bg-white/10 text-[#e6e8ec]">
                    <Home className="size-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#e3e5e8]">
                    Be the admin
                  </span>
                </div>
                <h2 className="mt-5 font-display text-[27px] font-semibold leading-tight tracking-tight sm:text-[30px]">
                  Start a new household
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#d3d6db]/80">
                  You’ll be the admin. You can rename the household, share the invite code and
                  manage members from Settings later.
                </p>
                <ul className="mt-4 space-y-2 text-[13px] font-medium text-[#d6d9de]/85">
                  <li className="flex items-center gap-2">
                    <span className="grid size-4 shrink-0 place-items-center rounded-full bg-saffron/20 text-[#e6e8ec]">
                      <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    11 ready-made spending categories
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="grid size-4 shrink-0 place-items-center rounded-full bg-saffron/20 text-[#e6e8ec]">
                      <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    Optional sample data to explore the app
                  </li>
                </ul>

                <div className="mt-6 rounded-[24px] border border-white/10 bg-[#0b0c0d] p-4 text-ink sm:p-5">
                  <CreateHouseholdForm />
                </div>
              </div>
            </section>

            {/* --------------------------------------------------- join */}
            <section className="flex flex-col rounded-[32px] border border-line bg-cream p-5 shadow-[0_34px_70px_-48px_rgba(0,0,0,0.9)] sm:rounded-[36px] sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-[#24262a] text-[#d7dae0]">
                  <Users className="size-5" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-line bg-paper/60 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft">
                  Have a code
                </span>
              </div>
              <h2 className="mt-5 font-display text-[27px] font-semibold leading-tight tracking-tight text-ink sm:text-[30px]">
                Join your family
              </h2>
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                Already have an invite code from your household admin? Enter it here to see the same
                expenses, budgets and bills as everyone else.
              </p>
              <ul className="mt-4 space-y-2 text-[13px] font-medium text-ink-soft">
                <li className="flex items-center gap-2">
                  <span className="grid size-4 shrink-0 place-items-center rounded-full bg-forest/15 text-forest">
                    <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                  </span>
                  Your own login — every entry shows who added it
                </li>
                <li className="flex items-center gap-2">
                  <span className="grid size-4 shrink-0 place-items-center rounded-full bg-forest/15 text-forest">
                    <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                  </span>
                  Edit or delete your own expenses and income
                </li>
              </ul>

              <div className="mt-6 rounded-[24px] border border-line bg-[#0b0c0d] p-4 sm:p-5">
                <JoinHouseholdForm />
              </div>
              <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-ink-soft">
                <KeyRound className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Invite codes are 8 characters and look like{" "}
                  <span className="rounded-md bg-[#24262a] px-1.5 py-0.5 font-semibold tracking-[0.08em] text-ink">
                    K7M2PQXR
                  </span>
                  . Ask an admin to regenerate the code if yours has expired.
                </span>
              </p>
            </section>
          </div>

          <p className="mt-8 text-center text-xs leading-5 text-ink-soft/80">
            Not {user.email}? Use “Switch account” above to sign in with a different email.
          </p>
        </main>
      </div>
    </div>
  );
}

function OnboardingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1080px] px-4 pb-20 pt-32 sm:px-6" aria-hidden="true">
      <div className="mx-auto h-4 w-28 rounded-full skeleton" />
      <div className="mx-auto mt-5 h-12 w-full max-w-xl rounded-2xl skeleton" />
      <div className="mx-auto mt-3 h-4 w-80 max-w-full rounded-full skeleton" />
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <div className="h-[430px] rounded-[32px] skeleton" />
        <div className="h-[430px] rounded-[32px] skeleton" />
      </div>
      <span className="sr-only">Loading onboarding…</span>
    </div>
  );
}
