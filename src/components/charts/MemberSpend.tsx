import { avatarTone, formatINR, initials } from "@/lib/format";
import type { MemberSlice } from "@/lib/finance";

const BAR_COLORS = ["#0f6b4f", "#e8a33d", "#3b82f6", "#e11d48", "#8b5cf6", "#0d9488"];

/** Horizontal bars showing how much each household member spent. */
export function MemberSpend({ slices, totalPaise }: { slices: MemberSlice[]; totalPaise: number }) {
  if (slices.length === 0 || totalPaise <= 0) {
    return (
      <div className="flex min-h-[180px] items-center justify-center text-center">
        <p className="max-w-[250px] text-sm leading-5 text-ink-soft">
          When members add expenses, you&apos;ll see who is spending what right here.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {slices.map((slice, index) => {
        const width = Math.max((slice.totalPaise / totalPaise) * 100, slice.totalPaise > 0 ? 2 : 0);
        return (
          <li key={slice.userId}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ${avatarTone(slice.name)}`}
                >
                  {initials(slice.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{slice.name}</p>
                  <p className="text-xs text-ink-soft">
                    {slice.count} {slice.count === 1 ? "expense" : "expenses"} ·{" "}
                    {Math.round(slice.share * 100)}% of spending
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
                {formatINR(slice.totalPaise)}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper-deep">
              <div
                className="h-full rounded-full transition-[width] duration-700"
                style={{
                  width: `${width}%`,
                  backgroundColor: BAR_COLORS[index % BAR_COLORS.length],
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
