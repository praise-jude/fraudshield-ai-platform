import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";

export default function VerifyEmailPage() {
  return (
    <AuthShell title="Check your email" subtitle="If this email is new, we sent it a confirmation link">
      <p className="text-sm text-ink-700 dark:text-white/70">
        Click the link in that email to verify your address and activate your organization. If you
        don&apos;t see it, check spam. Already registered? Sign in or{" "}
        <Link href="/auth/forgot-password" className="font-medium text-brand hover:underline">
          reset your password
        </Link>
        .
      </p>
      <Link
        href="/auth/sign-in"
        className="mt-6 block text-center text-sm font-medium text-brand hover:underline"
      >
        Back to sign in
      </Link>
    </AuthShell>
  );
}
