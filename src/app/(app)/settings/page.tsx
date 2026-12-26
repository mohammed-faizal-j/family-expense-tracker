import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Crown,
  Database,
  HardDrive,
  Home,
  KeyRound,
  LogOut,
  RefreshCw,
  Server,
  Smartphone,
  Sparkles,
  Tags,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { clearHouseholdDataAction, regenerateInviteCodeAction } from "@/actions/household";
import { seedSampleDataAction } from "@/actions/seed";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/Skeleton";
import { InstallAppCard } from "@/components/pwa/InstallAppCard";
import { CategoriesManager } from "@/components/settings/CategoriesManager";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { HouseholdNameForm, MembersList, ProfileForm } from "@/components/settings/SettingsForms";
import { ActionButton } from "@/components/ui/ActionButton";
import { CopyButton } from "@/components/ui/CopyButton";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { isLocalMode, requireHousehold } from "@/lib/auth";
import { createStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your profile, household, members, invite code and spending categories.",
};

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton cards={4} />}>
      <SettingsContent />
    </Suspense>
  );
}

async function SettingsContent() {
  const user = await requireHousehold();
  const store = await createStore(user);
  const [household, members, categories, expenses, incomes, bills, budgets] = await Promise.all([
    store.getHousehold(),
    store.listMembers(),
    store.listCategories(),
    store.listExpenses(),
    store.listIncomes(),
    store.listBills(),
    store.listBudgets(),
  ]);

  const isAdmin = user.role === "admin";
  const local = isLocalMode();
  const admins = members.filter((member) => member.role === "admin");
  const isFresh =
    expenses.length === 0 && incomes.length === 0 && bills.length === 0 && budgets.length === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Household & preferences"
        title="Settings"
        subtitle="Your profile, the people in your household, spending categories and how Expense Tracker is running."
      />

      {/* ------------------------------------------------ profile + household */}
      <div className="grid gap-5 lg:grid-cols-2">
        <SettingsSection
          icon={<UserRound className="size-[18px]" aria-hidden="true" />}
          title="Your profile"
          description="How you appear to the rest of the household on expenses and income."
        >
          <ProfileForm fullName={user.fullName} />
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line/70 pt-4 text-xs text-ink-soft">
            <span className="max-w-full truncate rounded-full border border-line bg-[#1a1c1f] px-2.5 py-1 font-semibold text-ink">
              {user.email}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold ${
                isAdmin ? "bg-[#24262a] text-[#d4d7dd]" : "bg-paper-deep text-ink-soft"
              }`}
            >
              {isAdmin ? (
                <Crown className="size-3" aria-hidden="true" />
              ) : (
                <Users className="size-3" aria-hidden="true" />
              )}
              {isAdmin ? "Household admin" : "Household member"}
            </span>
          </div>
        </SettingsSection>

        <SettingsSection
          icon={<Home className="size-[18px]" aria-hidden="true" />}
          title="Household"
          description={
            isAdmin
              ? "Rename your household. Members see the new name across the app right away."
              : "Only household admins can rename the household."
          }
        >
          {isAdmin ? (
            <HouseholdNameForm name={household.name} />
          ) : (
            <div className="rounded-2xl border border-line bg-[#1a1c1f] px-4 py-3.5">
              <p className="font-display text-[23px] font-semibold leading-snug text-ink">
                {household.name}
              </p>
              <p className="mt-1 text-xs leading-5 text-ink-soft">
                Ask an admin
                {admins.length > 0
                  ? ` (${admins.map((admin) => (admin.id === user.id ? "you" : admin.fullName)).join(", ")})`
                  : ""}{" "}
                if the household name needs changing.
              </p>
            </div>
          )}
        </SettingsSection>
      </div>

      {/* -------------------------------------------------- invite + members */}
      <div
        className={`grid gap-5 ${
          isAdmin ? "lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]" : ""
        }`}
      >
        {isAdmin ? (
          <SettingsSection
            icon={<KeyRound className="size-[18px]" aria-hidden="true" />}
            title="Invite family"
            description="Share this code with the people you want in your household."
          >
            <div className="rounded-2xl border border-dashed border-forest/30 bg-forest/[0.04] px-4 py-4 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-soft">
                Invite code
              </p>
              <p className="mt-2 select-all font-display text-[32px] font-semibold leading-none tracking-[0.1em] text-ink sm:text-[36px]">
                {household.inviteCode}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <CopyButton value={household.inviteCode} />
              <ActionButton
                action={regenerateInviteCodeAction}
                confirm={{
                  title: "Generate a new invite code?",
                  message:
                    "The current code stops working right away. Anyone who hasn’t joined yet will need the new code.",
                  confirmLabel: "Generate new code",
                }}
                variant="outline"
                size="sm"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" /> New code
              </ActionButton>
            </div>
            <ol className="mt-4 space-y-2 text-xs leading-5 text-ink-soft">
              <li className="flex gap-2">
                <span className="font-bold text-forest">1.</span>
                <span>
                  Ask each family member to create their own account at{" "}
                  <span className="font-semibold text-ink">/signup</span>.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-forest">2.</span>
                <span>
                  On the onboarding screen they pick <span className="font-semibold text-ink">Join your family</span>{" "}
                  and enter this code.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-forest">3.</span>
                <span>
                  Rotate the code whenever you like — anyone who hasn’t joined will need the new
                  one.
                </span>
              </li>
            </ol>
          </SettingsSection>
        ) : null}

        <SettingsSection
          icon={<Users className="size-[18px]" aria-hidden="true" />}
          title="Members"
          description={
            isAdmin
              ? "As an admin you can promote or demote members and remove people who no longer need access."
              : `Everyone with a login to ${household.name}. Only admins can change roles or remove members.`
          }
        >
          <MembersList
            members={members}
            currentUserId={user.id}
            isAdmin={isAdmin}
            householdName={household.name}
          />
        </SettingsSection>
      </div>

      {/* ---------------------------------------------------------- categories */}
      <SettingsSection
        icon={<Tags className="size-[18px]" aria-hidden="true" />}
        title="Spending categories"
        description="Categories group expenses across budgets, the dashboard and reports. Every member can add or edit them."
      >
        <CategoriesManager categories={categories} />
      </SettingsSection>

      {/* --------------------------------------------------------- sample data */}
      {isFresh ? (
        <section className="relative overflow-hidden rounded-[28px] bg-[#111214] p-6 text-[#f2f3f4] shadow-[0_30px_60px_-40px_rgba(17, 18, 20,0.7)] sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(195, 199, 206,0.35),transparent_65%)]"
          />
          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#e6e8ec]">
                <Sparkles className="size-3" aria-hidden="true" />
                Sample data
              </p>
              <h2 className="mt-3 font-display text-[27px] font-semibold leading-tight tracking-tight sm:text-[30px]">
                Want to see the app with numbers in it?
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#d0d3d9]/75">
                Load three months of demo expenses and income, eight category budgets and five
                recurring bills — with house rent already marked paid for this month. It only works
                while the household has no expenses, income, bills or budgets.
              </p>
            </div>
            <ActionButton
              action={seedSampleDataAction}
              variant="saffron"
              size="md"
              successMessage="Sample data loaded — explore the dashboard, budgets and reports."
            >
              <Sparkles className="size-4" aria-hidden="true" /> Load sample data
            </ActionButton>
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------- clear all data */}
      {!isFresh && isAdmin ? (
        <SettingsSection
          icon={<Trash2 className="size-[18px]" aria-hidden="true" />}
          title="Start fresh"
          description="Remove the sample data — or everything — and begin entering your own household’s numbers."
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">
                Clear all expenses, income, budgets and bills
              </p>
              <p className="mt-1 text-xs leading-5 text-ink-soft">
                This removes all{" "}
                <span className="font-semibold text-ink">
                  {expenses.length} {expenses.length === 1 ? "expense" : "expenses"}
                </span>
                ,{" "}
                <span className="font-semibold text-ink">
                  {incomes.length} {incomes.length === 1 ? "income entry" : "income entries"}
                </span>
                , <span className="font-semibold text-ink">{budgets.length} budgets</span> and{" "}
                <span className="font-semibold text-ink">{bills.length} bills</span> in{" "}
                {household.name}. Your login, household, invite code, members and spending
                categories stay exactly as they are. This can’t be undone.
              </p>
            </div>
            <ActionButton
              action={clearHouseholdDataAction}
              variant="danger"
              size="md"
              className="shrink-0"
              confirm={{
                title: "Clear all household data?",
                message:
                  "Every expense, income entry, budget and bill in this household will be permanently deleted, including any real records you’ve already entered. Logins, members, invite code and spending categories stay. This can’t be undone.",
                confirmLabel: "Yes, clear everything",
                tone: "danger",
              }}
              successMessage="All expenses, income, budgets and bills were cleared."
            >
              <Trash2 className="size-4" aria-hidden="true" /> Clear all data
            </ActionButton>
          </div>
        </SettingsSection>
      ) : null}

      {/* ---------------------------------------------------------- install app */}
      <SettingsSection
        icon={<Smartphone className="size-[18px]" aria-hidden="true" />}
        title="Install app"
        description="Put Expense Tracker on your home screen or desktop — it opens full-screen, like a native app."
      >
        <InstallAppCard />
      </SettingsSection>

      {/* ------------------------------------------------------- data + session */}
      <div className="grid gap-5 lg:grid-cols-2">
        <SettingsSection
          icon={<Server className="size-[18px]" aria-hidden="true" />}
          title="Data & mode"
          description="Where your household’s numbers live."
        >
          <div className="flex items-start gap-3 rounded-2xl border border-line bg-[#1a1c1f] px-4 py-3.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-paper-deep text-ink-soft">
              {local ? (
                <HardDrive className="size-4" aria-hidden="true" />
              ) : (
                <Database className="size-4" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">
                {local ? "Local mode — SQLite on this machine" : "Cloud mode — Supabase"}
              </p>
              <p className="mt-1 text-xs leading-5 text-ink-soft">
                {local
                  ? "Everything is stored in data/expense-tracker.db inside the project folder. No external services or keys needed. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to switch to Supabase."
                  : "Your household data and logins live in your Supabase project, protected by the row-level security rules in supabase/schema.sql."}
              </p>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection
          icon={<LogOut className="size-[18px]" aria-hidden="true" />}
          title="Session"
          description="You’re signed in on this device."
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{user.fullName}</p>
              <p className="truncate text-xs text-ink-soft">{user.email}</p>
            </div>
            <form action={signOutAction}>
              <SubmitButton
                variant="outline"
                size="md"
                pendingText="Signing out…"
                className="w-full sm:w-auto"
              >
                <LogOut className="size-4" aria-hidden="true" /> Sign out
              </SubmitButton>
            </form>
          </div>
        </SettingsSection>
      </div>
    </div>
  );
}
