interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  slices: DonutSlice[];
  centerLabel: string;
  centerValue: string;
  size?: number;
}

/** Hand-rolled SVG donut. Segments are drawn as dashed arcs on a circle. */
export function DonutChart({ slices, centerLabel, centerValue, size = 208 }: DonutChartProps) {
  const stroke = 26;
  const radius = (size - stroke) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const visible = slices.filter((slice) => slice.value > 0);
  const total = visible.reduce((sum, slice) => sum + slice.value, 0) || 1;

  // Each arc starts after every earlier slice; computed without mutation so the
  // chart stays a pure function of its props.
  const arcs = visible.map((slice, index) => {
    const fraction = slice.value / total;
    const earlier = visible.slice(0, index).reduce((sum, item) => sum + item.value, 0) / total;
    const fullLength = fraction * circumference;
    // Small breathing gap between segments; single slices stay whole.
    const gap = visible.length > 1 ? Math.min(fullLength * 0.3, 3) : 0;
    const length = Math.max(fullLength - gap, 0.75);
    return {
      label: slice.label,
      color: slice.color,
      percent: Math.round(fraction * 100),
      dashArray: `${length} ${circumference - length}`,
      dashOffset: -(earlier * circumference),
    };
  });

  const summary = arcs
    .map((arc) => `${arc.label} ${arc.percent}%`)
    .join(", ");

  return (
    <div className="relative mx-auto shrink-0" style={{ width: size, height: size }}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        role="img"
        aria-label={`${centerLabel}: ${centerValue}. ${summary || "No data yet."}`}
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#efe9dc"
          strokeWidth={stroke}
        />
        {arcs.map((arc) => (
          <circle
            key={arc.label}
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={arc.color}
            strokeWidth={stroke}
            strokeDasharray={arc.dashArray}
            strokeDashoffset={arc.dashOffset}
            transform={`rotate(-90 ${center} ${center})`}
          >
            <title>{`${arc.label}: ${arc.percent}%`}</title>
          </circle>
        ))}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
          {centerLabel}
        </span>
        <span className="mt-1 font-display text-[25px] font-semibold leading-none tabular-nums tracking-tight text-ink">
          {centerValue}
        </span>
      </div>
    </div>
  );
}
