export type ButtonVariant =
  | "primary"
  | "saffron"
  | "dark"
  | "outline"
  | "ghost"
  | "danger"
  | "danger-soft"
  | "sidebar";

export type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-forest text-white shadow-[0_10px_24px_-12px_rgba(15,107,79,0.75)] hover:bg-[#0c5a42]",
  saffron:
    "bg-saffron text-[#2a1c05] shadow-[0_10px_24px_-14px_rgba(232,163,61,0.9)] hover:brightness-95",
  dark: "bg-[#173d31] text-[#fbf6ea] hover:bg-[#0f2f25]",
  outline: "border border-line bg-white text-ink hover:border-forest/25 hover:bg-paper-deep/50",
  ghost: "text-ink-soft hover:bg-ink/[0.06] hover:text-ink",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
  "danger-soft": "text-rose-600 hover:bg-rose-50",
  sidebar: "border border-white/15 bg-white/[0.06] text-[#f3eee1] hover:bg-white/[0.12]",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-9 gap-1.5 rounded-xl px-3 text-[13px]",
  md: "h-11 gap-2 rounded-2xl px-4 text-sm",
  lg: "h-12 gap-2 rounded-2xl px-5 text-[15px]",
  icon: "size-9 rounded-xl",
  "icon-sm": "size-8 rounded-lg",
};

/** Shared button look for buttons, links and submit controls. */
export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  extra = "",
): string {
  return [
    "inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-semibold transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    extra,
  ]
    .filter(Boolean)
    .join(" ");
}
