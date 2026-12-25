/**
 * Date helpers. The household is assumed to be in India, so "today" is
 * computed in Asia/Kolkata regardless of where the server runs.
 * All calendar dates are plain YYYY-MM-DD strings and months are YYYY-MM.
 */

const TZ = "Asia/Kolkata";
const isoFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const pad = (n: number) => String(n).padStart(2, "0");

export function todayISO(): string {
  return isoFormatter.format(new Date());
}

export function currentMonth(): string {
  return todayISO().slice(0, 7);
}

export function isValidMonth(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function isValidISODate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function daysInMonth(month: string): number {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function monthRange(month: string): { from: string; to: string } {
  return { from: `${month}-01`, to: `${month}-${pad(daysInMonth(month))}` };
}

export function addMonths(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
}

/** Ascending list of `count` months ending at `month` (inclusive). */
export function lastMonths(month: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addMonths(month, i - (count - 1)));
}

export function monthLabel(month: string, style: "long" | "short" = "long"): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-IN", {
    month: style,
    year: "numeric",
    timeZone: "UTC",
  });
}

export function monthShort(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-IN", {
    month: "short",
    timeZone: "UTC",
  });
}

export function monthShortYear(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-IN", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
}

function utcDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** "24 Dec 2026" */
export function formatDay(iso: string): string {
  return utcDate(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "24 Dec" */
export function formatDayShort(iso: string): string {
  return utcDate(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/** "Thu" */
export function weekdayShort(iso: string): string {
  return utcDate(iso).toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" });
}

/** "Thursday, 24 December 2026" */
export function formatDayLong(iso: string): string {
  return utcDate(iso).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Whole days from `fromISO` to `toISO` (positive when `toISO` is later). */
export function daysBetween(fromISO: string, toISO: string): number {
  return Math.round((utcDate(toISO).getTime() - utcDate(fromISO).getTime()) / 86_400_000);
}

/** Due date of a monthly bill inside `month`, clamped to the month's last day. */
export function dueDateFor(month: string, dueDay: number): string {
  const day = Math.min(Math.max(1, dueDay), daysInMonth(month));
  return `${month}-${pad(day)}`;
}

export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
