"use client";

import { useState, useTransition, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import type { ActionResult } from "@/lib/types";
import { Modal } from "./Modal";
import { useToast } from "./ToastProvider";
import { buttonClass, type ButtonSize, type ButtonVariant } from "./button-styles";

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: "primary" | "danger";
}

interface ActionButtonProps {
  action: () => Promise<ActionResult>;
  children: ReactNode;
  confirm?: ConfirmOptions | string;
  successMessage?: string;
  errorFallback?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  title?: string;
  "aria-label"?: string;
  disabled?: boolean;
  onDone?: (result: ActionResult) => void;
}

/**
 * Button for firing a server action that returns an ActionResult, with an
 * optional confirmation dialog and automatic toast feedback.
 */
export function ActionButton({
  action,
  children,
  confirm,
  successMessage,
  errorFallback,
  variant = "primary",
  size = "md",
  className = "",
  title,
  "aria-label": ariaLabel,
  disabled,
  onDone,
}: ActionButtonProps) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const confirmOptions: ConfirmOptions | null = confirm
    ? typeof confirm === "string"
      ? { title: "Please confirm", message: confirm, confirmLabel: "Confirm", tone: "primary" }
      : { tone: "primary", confirmLabel: "Confirm", ...confirm }
    : null;

  const run = () => {
    setConfirmOpen(false);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) {
          toast.success(
            result.inviteCode
              ? `New invite code: ${result.inviteCode}`
              : (successMessage ?? "Done."),
          );
          onDone?.(result);
        } else {
          toast.error(result.error ?? errorFallback ?? "Something went wrong. Please try again.");
        }
      } catch (error) {
        const digest =
          error && typeof error === "object" && "digest" in error
            ? String((error as { digest?: unknown }).digest ?? "")
            : "";
        if (digest.startsWith("NEXT_REDIRECT")) throw error;
        toast.error(errorFallback ?? "Something went wrong. Please try again.");
      }
    });
  };

  return (
    <>
      <button
        type="button"
        title={title}
        aria-label={ariaLabel}
        disabled={disabled || pending}
        aria-busy={pending || undefined}
        onClick={() => (confirmOptions ? setConfirmOpen(true) : run())}
        className={buttonClass(variant, size, className)}
      >
        {pending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            {size !== "icon" && size !== "icon-sm" ? <span>{children}</span> : null}
          </>
        ) : (
          children
        )}
      </button>

      {confirmOptions ? (
        <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title={confirmOptions.title}>
          <p className="text-[15px] leading-6 text-ink-soft">{confirmOptions.message}</p>
          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className={buttonClass("outline", "md")}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={run}
              disabled={pending}
              className={buttonClass(confirmOptions.tone === "danger" ? "danger" : "primary", "md")}
            >
              {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
              {confirmOptions.confirmLabel ?? "Confirm"}
            </button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
