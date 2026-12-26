import { compactINR } from "@/lib/format";
import type { CategorySlice } from "@/lib/finance";
import { DonutChart } from "./DonutChart";

interface CategoryDonutProps {
  slices: CategorySlice[];
  totalPaise: number;
  maxLegend?: number;
}

const FOLD_COLOR = "#4a4d53";

/** Donut + legend of spending by category, folding the tail into "Others". */
export function CategoryDonut({ slices, totalPaise, maxLegend = 5 }: CategoryDonutProps) {
  if (slices.length === 0) {
    return (
      <div className="flex min-h-[230px] flex-col items-center justify-center gap-3 text-center">
        <DonutChart slices={[]} centerLabel="Spent" centerValue={compactINR(0)} size={164} />
        <p className="max-w-[220px] text-sm leading-5 text-ink-soft">
          No spending recorded here yet. Add an expense to see where the money goes.
        </p>
      </div>
    );
  }

  const top = slices.slice(0, maxLegend);
  const rest = slices.slice(maxLegend);
  const legend = top.map((slice) => ({
    name: slice.name,
    icon: slice.icon,
    color: slice.color,
    totalPaise: slice.totalPaise,
    share: slice.share,
  }));

  if (rest.length > 0) {
    const restTotal = rest.reduce((sum, slice) => sum + slice.totalPaise, 0);
    legend.push({
      name: `Others (${rest.length})`,
      icon: "•",
      color: FOLD_COLOR,
      totalPaise: restTotal,
      share: totalPaise > 0 ? restTotal / totalPaise : 0,
    });
  }

  return (
    <div className="grid items-center gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-7">
      <DonutChart
        slices={legend.map((item) => ({
          label: item.name,
          value: item.totalPaise,
          color: item.color,
        }))}
        centerLabel="Spent"
        centerValue={compactINR(totalPaise)}
      />
      <ul className="min-w-0 space-y-2.5">
        {legend.map((item) => (
          <li key={item.name} className="flex items-center gap-2.5">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <span className="shrink-0 text-base leading-none" aria-hidden="true">
              {item.icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
              <p className="text-xs tabular-nums text-ink-soft">
                {Math.round(item.share * 100)}% of spending
              </p>
            </div>
            <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
              {compactINR(item.totalPaise)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
