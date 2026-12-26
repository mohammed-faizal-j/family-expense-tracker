"use client";

import { MailCheck } from "lucide-react";
import { signInAction, signUpAction } from "@/actions/auth";
import { FieldError, FormError, Input, Label } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useServerForm } from "@/components/ui/useServerForm";

/** Email + password sign-in form. On success the action redirects. */
export function LoginForm() {
  const { state, formAction, pending } = useServerForm(signInAction);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormError message={state.error} />

      <div>
        <Label htmlFor="login-email">Email address</Label>
        <Input
          id="login-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          defaultValue=""
          invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "login-email-error" : undefined}
        />
        <FieldError id="login-email-error" message={errors.email} />
      </div>

      <div>
        <Label htmlFor="login-password">Password</Label>
        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "login-password-error" : undefined}
        />
        <FieldError id="login-password-error" message={errors.password} />
      </div>

      <SubmitButton
        pendingText="Signing in…"
        disabled={pending}
        size="lg"
        className="mt-2 w-full"
      >
        Sign in
      </SubmitButton>
    </form>
  );
}

/** New account form: name, email and a password of at least 8 characters. */
export function SignupForm() {
  const { state, formAction, pending } = useServerForm(signUpAction);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormError message={state.error} />

      {state.needsEmailConfirm ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium leading-5 text-emerald-100"
        >
          <MailCheck className="mt-0.5 size-4 shrink-0 text-emerald-300" aria-hidden="true" />
          <span>
            Almost there! We sent a confirmation link to your email. Confirm it, then sign in to
            set up your household.
          </span>
        </div>
      ) : null}

      <div>
        <Label htmlFor="signup-name">Your name</Label>
        <Input
          id="signup-name"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="e.g. Priya Sharma"
          maxLength={80}
          defaultValue=""
          invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? "signup-name-error" : undefined}
        />
        <FieldError id="signup-name-error" message={errors.fullName} />
      </div>

      <div>
        <Label htmlFor="signup-email">Email address</Label>
        <Input
          id="signup-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          defaultValue=""
          invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "signup-email-error" : undefined}
        />
        <FieldError id="signup-email-error" message={errors.email} />
      </div>

      <div>
        <Label htmlFor="signup-password" hint="at least 8 characters">
          Password
        </Label>
        <Input
          id="signup-password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a password"
          invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "signup-password-error" : undefined}
        />
        <FieldError id="signup-password-error" message={errors.password} />
      </div>

      <SubmitButton
        pendingText="Creating account…"
        disabled={pending}
        size="lg"
        className="mt-2 w-full"
      >
        Create account
      </SubmitButton>
    </form>
  );
}
