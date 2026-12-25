"use client";

import { useActionState, useEffect, useRef } from "react";
import type { ActionResult } from "@/lib/types";
import { useToast } from "./ToastProvider";

type FormAction = (state: ActionResult, formData: FormData) => Promise<ActionResult>;

interface ServerFormOptions {
  /** Called once after a successful submit (e.g. to close the dialog). */
  onSuccess?: (state: ActionResult) => void;
  /** Toast to show on success; omit for no toast. */
  successMessage?: string;
}

/**
 * Thin wrapper around useActionState that surfaces errors (rendered by the
 * form) and handles the success toast + callback exactly once per submit.
 */
export function useServerForm(action: FormAction, options: ServerFormOptions = {}) {
  const toast = useToast();
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(action, {});
  const handled = useRef<ActionResult | null>(null);
  const { onSuccess, successMessage } = options;

  useEffect(() => {
    if (!state.ok || handled.current === state) return;
    handled.current = state;
    if (successMessage) toast.success(successMessage);
    onSuccess?.(state);
  }, [state, toast, successMessage, onSuccess]);

  return { state, formAction, pending };
}
