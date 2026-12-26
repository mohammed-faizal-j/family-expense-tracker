import type { ReactNode } from "react";

interface SettingsSectionProps {
  icon: ReactNode;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Titled card used to group settings controls. */
export function SettingsSection({
  icon,
  title,
  description,
  children,
  className = "",
}: SettingsSectionProps) {
  return (
    <section
      className={`rounded-[28px] border border-line bg-cream p-5 shadow-[0_1px_2px_rgba(241, 242, 243,0.03)] sm:p-6 ${className}`}
    >
      <div className="flex items-start gap-3.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-forest/[0.08] text-forest">
          {icon}
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-[23px] font-semibold leading-tight tracking-tight text-ink">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-sm leading-6 text-ink-soft">{description}</p>
          ) : null}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
