import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonClass } from "@/components/ui/button-styles";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-16 text-center">
      <span className="grid size-16 place-items-center rounded-3xl bg-[#fbf1df] text-[#a56b17]">
        <Compass className="size-7" aria-hidden="true" />
      </span>
      <p className="mt-6 font-display text-[64px] font-semibold leading-none tracking-tight text-forest">
        404
      </p>
      <h1 className="mt-2 font-display text-[32px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[38px]">
        This page isn’t in the ledger.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-ink-soft">
        The link may be old or mistyped. Head back to familiar ground — the dashboard, or the home
        page if you’re not signed in.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
        <Link href="/dashboard" className={buttonClass("primary", "md")}>
          Go to dashboard
        </Link>
        <Link href="/" className={buttonClass("outline", "md")}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
