"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, Mail } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Password reset is not configured. Add the Supabase environment variables first."
      );
      return;
    }
    setError(null);
    startTransition(async () => {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/account/update-password`,
        }
      );
      if (resetError) setError(resetError.message);
      else setSent(true);
    });
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-primary/30 bg-primary-soft p-6">
        <Mail className="h-7 w-7 text-primary-text" />
        <h2 className="mt-3 font-display text-xl font-bold text-ink">
          Check your inbox
        </h2>
        <p className="mt-2 text-sm text-ink-on-soft">
          If an account exists for{" "}
          <span className="font-semibold text-ink">{email}</span>, a password
          reset link has been sent. The link expires after one hour.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-block min-h-11 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Sign In
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-line bg-surface p-6"
    >
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger"
        >
          {error}
        </div>
      )}
      <div>
        <label
          htmlFor="forgot-email"
          className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          Email Address
        </label>
        <input
          id="forgot-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Send reset link
      </button>
      <p className="text-center text-sm text-ink-muted">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-primary-text underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
