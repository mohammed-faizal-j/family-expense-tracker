import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your Expense Tracker account and set up your family household.",
};

export default function SignupPage() {
  return (
    <AuthShell
      title="Create your account."
      subtitle="One account per family member — then create a household or join one with an invite code."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-forest hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
