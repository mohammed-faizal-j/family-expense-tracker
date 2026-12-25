import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
}

/** Consistent page heading with serif display title and optional actions. */
export function PageHeader({ eyebrow, title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-forest/70">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-[34px] font-semibold leading-[1.05] tracking-[-0.02em] text-ink sm:text-[42px]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2.5 max-w-2xl text-sm leading-6 text-ink-soft sm:text-[15px]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2.5 md:justify-end">{actions}</div>
      ) : null}
    </div>
  );
}
