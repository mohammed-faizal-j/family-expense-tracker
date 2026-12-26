const inr0 = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inr2 = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format paise as Indian rupees, e.g. 12345678 -> "₹1,23,456.78". */
export function formatINR(paise: number, opts: { decimals?: boolean } = {}): string {
  const rupees = paise / 100;
  const hasPaise = Math.round(paise) % 100 !== 0;
  return opts.decimals || hasPaise ? inr2.format(rupees) : inr0.format(rupees);
}

/** Short form for charts and tight spaces: ₹8.5k, ₹1.2L, ₹2.4Cr. */
export function compactINR(paise: number): string {
  const sign = paise < 0 ? "-" : "";
  const rupees = Math.abs(paise) / 100;
  const trim = (n: number, digits = 1) => n.toFixed(digits).replace(/\.0+$/, "");
  if (rupees >= 1_00_00_000) return `${sign}₹${trim(rupees / 1_00_00_000, 2)}Cr`;
  if (rupees >= 1_00_000) return `${sign}₹${trim(rupees / 1_00_000)}L`;
  if (rupees >= 1_000) return `${sign}₹${trim(rupees / 1_000)}k`;
  return `${sign}₹${Math.round(rupees)}`;
}

/** Format an already-computed rupee value (e.g. axis labels, inputs). */
export function formatRupees(rupees: number): string {
  return inr0.format(rupees);
}

/**
 * Parse a user-typed rupee amount ("1,250.50", "₹ 900") into paise.
 * Returns null when the text is not a valid positive amount.
 */
export function parseAmountToPaise(input: unknown): number | null {
  if (typeof input !== "string") return null;
  const cleaned = input.replace(/[₹,\s]/g, "");
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(cleaned)) return null;
  const paise = Math.round(Number(cleaned) * 100);
  if (!Number.isFinite(paise) || paise <= 0) return null;
  return paise;
}

export function paiseToInput(paise: number): string {
  return (paise / 100).toFixed(2).replace(/\.00$/, "");
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function percent(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 100);
}

/** Deterministic soft avatar background for a name. */
export function avatarTone(seed: string): string {
  const tones = [
    "bg-emerald-400/15 text-emerald-200",
    "bg-amber-400/15 text-amber-200",
    "bg-sky-400/15 text-sky-200",
    "bg-rose-400/15 text-rose-200",
    "bg-violet-400/15 text-violet-200",
    "bg-teal-400/15 text-teal-200",
    "bg-orange-400/15 text-orange-200",
    "bg-indigo-400/15 text-indigo-200",
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return tones[hash % tones.length];
}

/** Pick readable ink for a coloured chip. Always white on these deep colors. */
export function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0").slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
