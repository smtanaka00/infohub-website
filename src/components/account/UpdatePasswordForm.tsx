"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { updatePassword } from "@/app/actions/account";
import type { ActionState } from "@/lib/actions/types";

export function UpdatePasswordForm() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [result, setResult] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("password", password);
    formData.set("confirm", confirm);
    startTransition(async () => setResult(await updatePassword(formData)));
  };

  if (result?.ok) {
    return (
      <div className="rounded-2xl border border-primary/30 bg-primary-soft p-6">
        <CheckCircle2 className="h-7 w-7 text-primary-text" />
        <h2 className="mt-3 font-display text-xl font-bold text-ink">
          Password updated
        </h2>
        <p className="mt-2 text-sm text-ink-on-soft">{result.message}</p>
        <Link
          href="/dashboard"
          className="mt-4 inline-block min-h-11 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          Go to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-line bg-surface p-6"
    >
      {result?.error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger"
        >
          {result.error}
        </div>
      )}
      <div>
        <label
          htmlFor="new-password"
          className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          New Password
        </label>
        <input
          id="new-password"
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
        />
      </div>
      <div>
        <label
          htmlFor="confirm-password"
          className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          Confirm New Password
        </label>
        <input
          id="confirm-password"
          type="password"
          required
          minLength={8}
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Update Password
      </button>
    </form>
  );
}
