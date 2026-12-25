import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { AppSkeleton } from "@/components/layout/Skeleton";
import { requireHousehold } from "@/lib/auth";

/**
 * Layout for every signed-in, onboarded page. The auth check reads cookies, so
 * it lives inside Suspense to keep Cache Components happy; the static shell
 * shows the sidebar skeleton while the household loads.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AppSkeleton />}>
      <AppLayoutContent>{children}</AppLayoutContent>
    </Suspense>
  );
}

async function AppLayoutContent({ children }: { children: ReactNode }) {
  const user = await requireHousehold();
  return (
    <AppShell
      user={{
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        householdName: user.householdName ?? "Your household",
      }}
    >
      {children}
    </AppShell>
  );
}
