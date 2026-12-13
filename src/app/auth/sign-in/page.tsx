"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import FormField from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { signInSchema, type SignInInput } from "@/lib/validation/auth";

const REMEMBERED_EMAIL_KEY = "fraudshield:remembered-email";

// /auth/callback sends failed email links here with ?error=verification_failed.
const subscribeToNothing = () => () => {};
const readLinkFailed = () => new URLSearchParams(window.location.search).get("error") === "verification_failed";

export default function SignInPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const linkFailed = useSyncExternalStore(subscribeToNothing, readLinkFailed, () => false);
  const message =
    serverError ??
    (linkFailed
      ? "That link didn't work. It may have expired or been opened in a different browser. Request a new one."
      : null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SignInInput>({ resolver: zodResolver(signInSchema) });

  useEffect(() => {
    const email = localStorage.getItem(REMEMBERED_EMAIL_KEY);
    if (!email) return;
    setValue("email", email);
    setValue("rememberMe", true);
  }, [setValue]);

  async function onSubmit(values: SignInInput) {
    setServerError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error ?? "Sign in failed");
        return;
      }
      // Only the email is stored; the browser's password manager handles passwords.
      if (values.rememberMe) localStorage.setItem(REMEMBERED_EMAIL_KEY, values.email);
      else localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      router.push("/dashboard");
      router.refresh();
    } catch {
      setServerError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Sign in" subtitle="Access your organization's fraud monitoring dashboard">
      {message && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField
          label="Work email"
          htmlFor="email"
          type="email"
          autoComplete="email"
          register={register("email")}
          error={errors.email?.message}
        />
        <FormField
          label="Password"
          htmlFor="password"
          type="password"
          autoComplete="current-password"
          register={register("password")}
          error={errors.password?.message}
        />
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-ink-700 dark:text-white/70">
            <input type="checkbox" {...register("rememberMe")} className="h-4 w-4 rounded border-gray-300" />
            Remember me
          </label>
          <Link href="/auth/forgot-password" className="font-medium text-brand hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" disabled={loading} className="bg-brand hover:bg-brand-deep">
          {loading ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-500 dark:text-white/60">
        Don&apos;t have an organization account?{" "}
        <Link href="/auth/sign-up" className="font-medium text-brand hover:underline">
          Register
        </Link>
      </p>
    </AuthShell>
  );
}
