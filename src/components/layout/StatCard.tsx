import type { ReactNode } from "react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";

export type StatTone = "forest" | "saffron" | "rose" | "neutral" | "sky";

const CHIP: Record<StatTone, string> = {
  forest: "bg-forest/[0.08] text-forest",
  saffron: "bg-[#24262a] text-[#d7dae0]",
  rose: "bg-rose-500/10 text-rose-300",
  neutral: "bg-paper-deep text-ink-soft",
  sky: "bg-sky-500/10 text-sky-300",
};

interface StatCardProps {
  label: string;
  value: string;
  icon?: ReactNode;
  tone?: StatTone;
  footer?: ReactNode;
  className?: string;
  valueClassName?: string;
}

/** KPI tile with a small label, a display-size figure and an optional footer. */
export function StatCard({
  label,
  value,
  icon,
  tone = "neutral",
  footer,
  className = "",
  valueClassName = "",
}: StatCardProps) {
  return (
    <article
      className={`rounded-[26px] border border-line bg-cream p-5 shadow-[0_1px_2px_rgba(241, 242, 243,0.03)] ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft">
          {label}
        </p>
        {icon ? (
          <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${CHIP[tone]}`}>
            {icon}
          </span>
        ) : null}
      </div>
      <p
        className={`mt-2.5 truncate font-display text-[29px] font-semibold leading-none tracking-tight tabular-nums text-ink sm:text-[33px] ${valueClassName}`}
      >
        {value}
      </p>
      {footer ? <div className="mt-3.5 text-xs leading-5 text-ink-soft">{footer}</div> : null}
    </article>
  );
}

/**
 * Month-over-month change pill. `invert` flips the colour logic for metrics
 * where an increase is bad (spending).
 */
export function DeltaBadge({
  pct,
  invert = false,
}: {
  pct: number | null;
  invert?: boolean;
}) {
  if (pct === null) {
    return <span className="text-ink-soft/85">No prior-month baseline</span>;
  }
  const flat = pct === 0;
  const up = pct > 0;
  const good = invert ? !up : up;
  const tone = flat ? "text-ink-soft" : good ? "text-forest" : "text-rose-400";
  const Icon = flat ? Minus : up ? TrendingUp : TrendingDown;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
      <span className={`inline-flex items-center gap-1 font-bold tabular-nums ${tone}`}>
        <Icon className="size-3.5" aria-hidden="true" />
        {up ? "+" : ""}
        {pct}%
      </span>
      <span>vs last month</span>
    </span>
  );
}
