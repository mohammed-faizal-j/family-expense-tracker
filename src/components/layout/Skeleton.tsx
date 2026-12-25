/** Loading placeholders for streamed pages (Cache Components Suspense shells). */

export function PageSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <div className="skeleton h-3 w-24 rounded-full" />
          <div className="skeleton h-10 w-56 rounded-2xl" />
          <div className="skeleton h-4 w-72 max-w-full rounded-full" />
        </div>
        <div className="skeleton h-11 w-48 rounded-2xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: cards }).map((_, index) => (
          <div key={index} className="skeleton h-[140px] rounded-3xl" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-5">
        <div className="skeleton h-[320px] rounded-3xl xl:col-span-3" />
        <div className="skeleton h-[320px] rounded-3xl xl:col-span-2" />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function AppSkeleton() {
  return (
    <div className="min-h-dvh bg-paper" aria-hidden="true">
      <div className="fixed inset-y-0 left-0 hidden w-[264px] flex-col bg-[#14382c] p-6 lg:flex">
        <div className="h-10 w-40 rounded-2xl bg-white/10" />
        <div className="mt-8 h-[88px] rounded-2xl bg-white/[0.07]" />
        <div className="mt-8 space-y-2.5">
          {Array.from({ length: 7 }).map((_, index) => (
            <div key={index} className="h-10 rounded-xl bg-white/[0.07]" />
          ))}
        </div>
      </div>
      <div className="lg:pl-[264px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-10 lg:pb-14 lg:pt-9">
          <PageSkeleton />
        </div>
      </div>
      <span className="sr-only">Loading your household…</span>
    </div>
  );
}
