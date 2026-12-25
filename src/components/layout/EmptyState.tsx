import type { ReactNode } from "react";

const TONE = {
  saffron: "bg-[#fbf1df] text-[#a56b17]",
  forest: "bg-forest/[0.08] text-forest",
  neutral: "bg-paper-deep text-ink-soft",
} as const;

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  tone?: keyof typeof TONE;
}

/** Centered dashed placeholder for empty lists and reports. */
export function EmptyState({ icon, title, description, action, tone = "saffron" }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-line bg-cream/70 px-6 py-12 text-center">
      <span className={`grid size-14 place-items-center rounded-3xl ${TONE[tone]}`}>{icon}</span>
      <h2 className="mt-4 font-display text-[25px] font-semibold leading-tight text-ink">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-ink-soft">{description}</p>
      {action ? <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">{action}</div> : null}
    </div>
  );
}
