import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, TitleHighlight } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your Expense Tracker account and set up your family household.",
};

export default function SignupPage() {
  return (
    <AuthShell
      mode="signup"
      eyebrow="Create account"
      title={
        <>
          <span className="block">Create your</span>
          <TitleHighlight>account.</TitleHighlight>
        </>
      }
      subtitle="One account per family member — then create a household or join one with an invite code."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#f2f3f4] underline decoration-white/30 underline-offset-4 transition hover:decoration-white"
          >
            Sign in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
