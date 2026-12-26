import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { CircleAlert } from "lucide-react";

const FIELD_BASE =
  "w-full rounded-2xl border bg-[#1a1c1f] px-4 text-[15px] text-ink placeholder:text-ink-soft/45 shadow-[inset_0_1px_2px_rgba(241, 242, 243,0.04)] transition focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:bg-paper-deep/50";

function tone(invalid?: boolean): string {
  return invalid
    ? "border-rose-500/50 focus:border-rose-400 focus:ring-rose-500/10"
    : "border-line focus:border-forest focus:ring-forest/10";
}

export function Input({
  invalid,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input {...props} aria-invalid={invalid || undefined} className={`${FIELD_BASE} h-12 ${tone(invalid)} ${className}`} />;
}

export function Textarea({
  invalid,
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      {...props}
      aria-invalid={invalid || undefined}
      className={`${FIELD_BASE} min-h-[92px] resize-y py-3 leading-6 ${tone(invalid)} ${className}`}
    />
  );
}

export function Select({
  invalid,
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select
      {...props}
      aria-invalid={invalid || undefined}
      className={`${FIELD_BASE} h-12 pr-9 ${tone(invalid)} ${className}`}
    >
      {children}
    </select>
  );
}

export function Label({
  htmlFor,
  children,
  hint,
}: {
  htmlFor?: string;
  children: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px] font-semibold text-ink"
    >
      <span>{children}</span>
      {hint ? <span className="text-xs font-medium text-ink-soft">{hint}</span> : null}
    </label>
  );
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-semibold text-rose-400">
      {message}
    </p>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium leading-5 text-rose-200"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
