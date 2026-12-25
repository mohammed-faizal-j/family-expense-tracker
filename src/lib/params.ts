import { currentMonth, isValidMonth } from "./dates";

/** First value of a Next.js search param that may repeat. */
export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Validates a `month` search param (YYYY-MM). Missing or malformed values fall
 * back to the current month, and future months are clamped to the current one
 * because there is nothing useful to show there yet.
 */
export function resolveMonth(raw: string | string[] | undefined): string {
  const value = firstParam(raw);
  const max = currentMonth();
  if (!isValidMonth(value)) return max;
  return value > max ? max : value;
}
