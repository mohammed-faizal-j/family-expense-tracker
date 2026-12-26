"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  ChartPie,
  Crown,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PiggyBank,
  Plus,
  ReceiptText,
  Settings,
  Sparkles,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { BrandMark, BrandTile } from "@/components/brand/Logo";
import { avatarTone, initials } from "@/lib/format";
import type { Role } from "@/lib/types";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { buttonClass } from "@/components/ui/button-styles";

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

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The main menu itself. Rendered inside the fixed desktop sidebar and again
 * inside the slide-in drawer on phones, so both surfaces stay identical.
 */
function SidebarContent({
  user,
  pathname,
  onClose,
  onNavigate,
  preloadBrand = false,
}: {
  user: AppShellUser;
  pathname: string;
  onClose?: () => void;
  onNavigate?: () => void;
  preloadBrand?: boolean;
}) {
  const isAdmin = user.role === "admin";

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-[#8b9099]/25 blur-3xl"
      />

      {onClose ? (
        <div className="relative flex justify-end px-4 pb-1 pt-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close main menu"
            title="Close main menu"
            className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-[#ebecef] transition hover:bg-white/[0.14] focus-visible:outline-white/70"
          >
            <X className="size-[18px]" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <div className={`relative px-6 pb-6 ${onClose ? "pt-1" : "pt-7"}`}>
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="group inline-flex items-center gap-3"
        >
          <BrandTile
            className="size-12 transition duration-200 group-hover:-rotate-2"
            preload={preloadBrand}
          />
          <span>
            <span className="block whitespace-nowrap font-display text-[20px] font-semibold leading-none tracking-[-0.02em] text-[#f2f3f4]">
              Expense Tracker
            </span>
            <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.24em] text-[#c2c6cc]/65">
              Family ledger
            </span>
          </span>
        </Link>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#c2c6cc]/55">
            Household
          </p>
          <p
            className="mt-1 truncate font-display text-[19px] font-medium leading-snug text-[#f2f3f4]"
            title={user.householdName}
          >
            {user.householdName}
          </p>
          <span
            className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              isAdmin ? "bg-saffron/20 text-[#e6e8ec]" : "bg-white/10 text-[#d0d3d8]"
            }`}
          >
            {isAdmin ? <Crown className="size-3" /> : <Users className="size-3" />}
            {isAdmin ? "Admin" : "Member"}
          </span>
        </div>
      </div>

      <nav className="scroll-slim relative flex-1 overflow-y-auto px-3.5 pb-4" aria-label="Main menu">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#c2c6cc]/45">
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
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#d2d5da] text-[#111214] shadow-[0_8px_20px_-10px_rgba(0,0,0,0.5)]"
                      : "text-[#d3d6db]/80 hover:bg-white/[0.07] hover:text-white"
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
          <p className="flex items-center gap-1.5 text-xs font-bold text-[#e6e8ec]">
            <Sparkles className="size-3.5" /> Family tip
          </p>
          <p className="mt-1.5 text-[13px] leading-5 text-[#d0d3d9]/70">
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
            <p className="truncate text-sm font-semibold text-[#f2f3f4]">{user.fullName}</p>
            <p className="truncate text-xs text-[#c2c6cc]/55">{user.email}</p>
          </div>
        </div>
        <form action={signOutAction} className="mt-3">
          <SubmitButton variant="sidebar" size="sm" className="w-full" pendingText="Signing out…">
            <LogOut className="size-4" /> Sign out
          </SubmitButton>
        </form>
      </div>
    </>
  );
}

/**
 * Phones and small tablets: the main menu opens as a slide-in drawer from the
 * header's Menu button and closes with its X, the backdrop, Escape, or after
 * picking a page.
 */
function MobileMenu({
  user,
  pathname,
  triggerRef,
  onClose,
}: {
  user: AppShellUser;
  pathname: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel?.focus({ preventScroll: true });

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const onDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) onCloseRef.current();
    };
    desktopQuery.addEventListener("change", onDesktop);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null,
      );
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktopQuery.removeEventListener("change", onDesktop);
      document.body.style.overflow = previousOverflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [triggerRef]);

  return createPortal(
    <div className="fixed inset-0 z-[100] lg:hidden">
      <div
        className="animate-fade absolute inset-0 bg-[#000000]/60 backdrop-blur-[3px]"
        onMouseDown={() => onCloseRef.current()}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        id="mobile-main-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Main menu"
        tabIndex={-1}
        className="animate-drawer relative flex h-full w-[min(86vw,308px)] max-w-full flex-col overflow-hidden bg-[#111214] text-[#eff0f1] shadow-[24px_0_70px_-20px_rgba(0,0,0,0.65)] outline-none"
      >
        <SidebarContent
          user={user}
          pathname={pathname}
          onClose={() => onCloseRef.current()}
          onNavigate={() => onCloseRef.current()}
        />
      </div>
    </div>,
    document.body,
  );
}

/**
 * Authenticated frame: collapsible dark forest main menu on desktop, the same
 * menu as a slide-in drawer on phones, plus bottom tabs and a floating add
 * button for quick mobile navigation.
 */
export function AppShell({ user, children }: { user: AppShellUser; children: ReactNode }) {
  const pathname = usePathname();
  // Remember which page the drawer was opened on: navigating to another page
  // changes pathname, so the drawer closes without an effect or extra render.
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileOpen = mobileOpenPath === pathname;
  const closeMobile = () => setMobileOpenPath(null);

  const activeLabel = NAV.find((item) => isActive(pathname, item.href))?.label ?? "Overview";

  return (
    <div className="min-h-dvh bg-paper text-ink">
      {/* ------------------------------------------------------- desktop main menu */}
      <aside
        id="desktop-main-menu"
        aria-label="Main menu"
        aria-hidden={!desktopOpen || undefined}
        inert={!desktopOpen ? true : undefined}
        className={`fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col overflow-hidden bg-[#111214] text-[#eff0f1] transition-transform duration-300 ease-out lg:flex ${
          desktopOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent
          user={user}
          pathname={pathname}
          onClose={() => setDesktopOpen(false)}
          preloadBrand
        />
      </aside>

      {/* -------------------------------------------------------------- main area */}
      <div
        className={`flex min-h-dvh flex-col transition-[padding-left] duration-300 ease-out ${
          desktopOpen ? "lg:pl-[264px]" : "lg:pl-0"
        }`}
      >
        <header
          className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-md"
          style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
          {/* phones and tablets: brand + Menu button */}
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:hidden">
            <Link
              href="/dashboard"
              className="flex min-w-0 items-center gap-2"
              aria-label="Expense Tracker dashboard"
            >
              <BrandMark className="h-9 w-auto shrink-0 sm:h-10" preload />
              <span className="truncate whitespace-nowrap font-display text-[18px] font-semibold tracking-tight text-ink sm:text-[20px]">
                Expense Tracker
              </span>
            </Link>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/settings"
                aria-label="Settings and profile"
                className="hidden items-center rounded-full border border-line bg-cream p-1 shadow-sm min-[420px]:inline-flex"
              >
                <span
                  className={`grid size-8 place-items-center rounded-full text-[11px] font-bold ${avatarTone(user.fullName)}`}
                >
                  {initials(user.fullName)}
                </span>
              </Link>
              <button
                ref={mobileTriggerRef}
                type="button"
                onClick={() => setMobileOpenPath(pathname)}
                aria-label="Open main menu"
                aria-haspopup="dialog"
                aria-expanded={mobileOpen}
                aria-controls="mobile-main-menu"
                className={buttonClass("outline", "sm", "gap-1.5 rounded-full bg-cream px-3.5")}
              >
                <Menu className="size-4" aria-hidden="true" />
                Menu
              </button>
            </div>
          </div>

          {/* desktop: open / close the main menu + a quick add action */}
          <div className="hidden h-14 items-center justify-between gap-4 px-6 lg:flex lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDesktopOpen((open) => !open)}
                aria-label={desktopOpen ? "Close main menu" : "Open main menu"}
                aria-controls="desktop-main-menu"
                aria-expanded={desktopOpen}
                title={desktopOpen ? "Close main menu" : "Open main menu"}
                className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-cream text-ink-soft shadow-sm transition hover:border-forest/25 hover:text-ink"
              >
                {desktopOpen ? (
                  <PanelLeftClose className="size-[18px]" aria-hidden="true" />
                ) : (
                  <PanelLeftOpen className="size-[18px]" aria-hidden="true" />
                )}
              </button>
              <span className="truncate font-display text-[20px] font-semibold tracking-tight text-ink">
                {activeLabel}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="hidden items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1.5 text-xs font-semibold text-ink-soft xl:inline-flex">
                <Users className="size-3.5" aria-hidden="true" />
                <span className="max-w-[180px] truncate">{user.householdName}</span>
              </span>
              <Link href="/expenses?new=1" className={buttonClass("primary", "sm", "px-3.5")}>
                <Plus className="size-4" aria-hidden="true" />
                Add expense
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-10 lg:pb-14 lg:pt-8">
          {children}
        </main>
      </div>

      {/* ------------------------------------------------------------- mobile bars */}
      <Link
        href="/expenses?new=1"
        aria-label="Add expense"
        style={{ bottom: "calc(5rem + env(safe-area-inset-bottom))" }}
        className="fixed right-4 z-40 grid size-14 place-items-center rounded-2xl bg-forest text-[#1a1307] shadow-[0_16px_34px_-10px_rgba(210, 213, 218,0.75)] transition active:scale-95 lg:hidden"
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

      {mobileOpen ? (
        <MobileMenu
          user={user}
          pathname={pathname}
          triggerRef={mobileTriggerRef}
          onClose={closeMobile}
        />
      ) : null}
    </div>
  );
}
