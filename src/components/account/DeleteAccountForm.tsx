"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteAccount } from "@/app/actions/account";
import type { ActionState } from "@/lib/actions/types";

export function DeleteAccountForm() {
  const [confirmation, setConfirmation] = useState("");
  const [result, setResult] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("confirmation", confirmation);
    startTransition(async () => setResult(await deleteAccount(formData)));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {result?.error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger"
        >
          {result.error}
        </div>
      )}
      <label
        htmlFor="delete-confirmation"
        className="block text-xs text-ink-muted"
      >
        Type <span className="font-mono font-semibold text-ink">DELETE</span> to
        permanently delete your account and consented profile data.
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id="delete-confirmation"
          type="text"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          placeholder="DELETE"
          className="w-40 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-danger focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending || confirmation !== "DELETE"}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-danger bg-surface px-4 py-2.5 text-sm font-semibold text-danger hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
          Delete Account
        </button>
      </div>
    </form>
  );
}
