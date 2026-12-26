import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, TitleHighlight } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Expense Tracker household ledger.",
};

export default function LoginPage() {
  return (
    <AuthShell
      mode="login"
      eyebrow="Welcome back"
      title={
        <>
          <span className="block">Welcome</span>
          <TitleHighlight>back.</TitleHighlight>
        </>
      }
      subtitle="Sign in to pick up where your household left off."
      footer={
        <>
          New to Expense Tracker?{" "}
          <Link
            href="/signup"
            className="font-semibold text-[#f2f3f4] underline decoration-white/30 underline-offset-4 transition hover:decoration-white"
          >
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
