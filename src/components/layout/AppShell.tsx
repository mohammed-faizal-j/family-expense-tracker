"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  ChartPie,
  Crown,
  HandCoins,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  Plus,
  ReceiptText,
  Settings,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { avatarTone, initials } from "@/lib/format";
import type { Role } from "@/lib/types";
import { SubmitButton } from "@/components/ui/SubmitButton";

export interface AppShellUser {
  fullName: string;
  email: string;
  role: Role;
  householdName: string;
}

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", icon: ReceiptText },
  { href: "/income", label: "Income", icon: HandCoins },
  { href: "/budgets", label: "Budgets", icon: PiggyBank },
  { href: "/bills", label: "Bills", icon: CalendarClock },
  { href: "/reports", label: "Reports", icon: ChartPie },
  { href: "/settings", label: "Settings", icon: Settings },
];

const MOBILE_NAV: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", icon: ReceiptText },
  { href: "/income", label: "Income", icon: HandCoins },
  { href: "/bills", label: "Bills", icon: CalendarClock },
  { href: "/reports", label: "Reports", icon: ChartPie },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Authenticated frame: dark forest sidebar on desktop, compact top bar +
 * bottom tab bar + floating add button on phones.
 */
export function AppShell({ user, children }: { user: AppShellUser; children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = user.role === "admin";

  return (
    <div className="min-h-dvh bg-paper text-ink">
      {/* ------------------------------------------------------- desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col overflow-hidden bg-[#14382c] text-[#f4efe2] lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-[#2f7d5e]/25 blur-3xl"
        />
        <div className="relative px-6 pb-6 pt-7">
          <Link href="/dashboard" className="group inline-flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-2xl bg-saffron font-display text-[26px] font-bold leading-none text-[#1b2b24] shadow-[0_8px_20px_rgba(0,0,0,0.28)] transition group-hover:rotate-[-4deg]">
              ₹
            </span>
            <span>
              <span className="block whitespace-nowrap font-display text-[20px] font-semibold leading-none tracking-[-0.02em] text-[#fbf6ea]">
                Expense Tracker
              </span>
              <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.24em] text-[#c8d3c9]/65">
                Family ledger
              </span>
            </span>
          </Link>

          <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#c8d3c9]/55">
              Household
            </p>
            <p
              className="mt-1 truncate font-display text-[19px] font-medium leading-snug text-[#fbf6ea]"
              title={user.householdName}
            >
              {user.householdName}
            </p>
            <span
              className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                isAdmin ? "bg-saffron/20 text-[#f6d78c]" : "bg-white/10 text-[#d8e2d9]"
              }`}
            >
              {isAdmin ? <Crown className="size-3" /> : <Users className="size-3" />}
              {isAdmin ? "Admin" : "Member"}
            </span>
          </div>
        </div>

        <nav className="scroll-slim relative flex-1 overflow-y-auto px-3.5 pb-4" aria-label="Main">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#c8d3c9]/45">
            Menu
          </p>
          <ul className="space-y-1">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      active
                        ? "bg-[#f8f2e4] text-[#14382c] shadow-[0_8px_20px_-10px_rgba(0,0,0,0.5)]"
                        : "text-[#dbe4dc]/80 hover:bg-white/[0.07] hover:text-white"
                    }`}
                  >
                    <Icon className="size-[18px] shrink-0" />
                    <span>{item.label}</span>
                    {active ? (
                      <span className="ml-auto size-1.5 rounded-full bg-saffron" aria-hidden="true" />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 rounded-2xl border border-dashed border-white/15 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#f6d78c]">
              <Sparkles className="size-3.5" /> Family tip
            </p>
            <p className="mt-1.5 text-[13px] leading-5 text-[#d7e0d8]/70">
              Everyone signs in separately, so every rupee is tagged with who spent it.
            </p>
          </div>
        </nav>

        <div className="relative border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold ${avatarTone(user.fullName)}`}
            >
              {initials(user.fullName)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#fbf6ea]">{user.fullName}</p>
              <p className="truncate text-xs text-[#c8d3c9]/55">{user.email}</p>
            </div>
          </div>
          <form action={signOutAction} className="mt-3">
            <SubmitButton variant="sidebar" size="sm" className="w-full" pendingText="Signing out…">
              <LogOut className="size-4" /> Sign out
            </SubmitButton>
          </form>
        </div>
      </aside>

      {/* -------------------------------------------------------------- main area */}
      <div className="lg:pl-[264px]">
        <header
          className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line/70 bg-paper/85 px-4 pb-3 backdrop-blur-md lg:hidden"
          style={{ paddingTop: "calc(0.75rem + env(safe-area-inset-top))" }}
        >
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-xl bg-[#14382c] font-display text-lg font-bold leading-none text-saffron">
              ₹
            </span>
            <span className="whitespace-nowrap font-display text-[20px] font-semibold tracking-tight text-ink">
              Expense Tracker
            </span>
          </Link>
          <Link
            href="/settings"
            aria-label="Settings and profile"
            className="flex items-center gap-2 rounded-full border border-line bg-cream py-1 pl-1 pr-2.5 shadow-sm"
          >
            <span
              className={`grid size-7 place-items-center rounded-full text-[11px] font-bold ${avatarTone(user.fullName)}`}
            >
              {initials(user.fullName)}
            </span>
            <Settings className="size-4 text-ink-soft" />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-[1200px] px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-10 lg:pb-14 lg:pt-9">
          {children}
        </main>
      </div>

      {/* ------------------------------------------------------------- mobile bars */}
      <Link
        href="/expenses?new=1"
        aria-label="Add expense"
        style={{ bottom: "calc(5rem + env(safe-area-inset-bottom))" }}
        className="fixed right-4 z-40 grid size-14 place-items-center rounded-2xl bg-forest text-white shadow-[0_16px_34px_-10px_rgba(15,107,79,0.75)] transition active:scale-95 lg:hidden"
      >
        <Plus className="size-6" />
      </Link>

      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5 px-2">
          {MOBILE_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-0.5 px-1 pb-2 pt-2.5 text-[10.5px] font-semibold ${
                    active ? "text-forest" : "text-ink-soft"
                  }`}
                >
                  <span
                    className={`grid h-8 w-12 place-items-center rounded-full transition ${
                      active ? "bg-forest/10" : ""
                    }`}
                  >
                    <Icon className="size-[19px]" />
                  </span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
