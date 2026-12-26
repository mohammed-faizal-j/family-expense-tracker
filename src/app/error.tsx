"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { buttonClass } from "@/components/ui/button-styles";

/** Route-level error boundary for unexpected failures. */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-16 text-center">
      <span className="grid size-16 place-items-center rounded-3xl bg-rose-500/10 text-rose-300">
        <TriangleAlert className="size-7" aria-hidden="true" />
      </span>
      <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.22em] text-forest/70">
        Something went wrong
      </p>
      <h1 className="mt-2 font-display text-[34px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[42px]">
        We couldn’t load this page.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-ink-soft">
        Your data is safe. This is usually a temporary hiccup — try again, or head back to the
        dashboard.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
        <button type="button" onClick={reset} className={buttonClass("primary", "md")}>
          <RotateCcw className="size-4" aria-hidden="true" /> Try again
        </button>
        <Link href="/dashboard" className={buttonClass("outline", "md")}>
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}
