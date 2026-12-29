"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Link2 } from "lucide-react";
import { submitParentLinkRequest } from "@/app/actions/parent";
import type { ActionState } from "@/lib/actions/types";

export function ParentLinkRequestForm() {
  const router = useRouter();
  const [studentEmail, setStudentEmail] = useState("");
  const [relationship, setRelationship] = useState("Mother");
  const [result, setResult] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("studentEmail", studentEmail);
    formData.set("relationship", relationship);
    startTransition(async () => {
      const response = await submitParentLinkRequest(formData);
      setResult(response);
      if (response.ok) {
        setStudentEmail("");
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {result?.message && (
        <div className="rounded-xl border border-primary/30 bg-primary-soft p-3 text-xs text-ink-on-soft">
          {result.message}
        </div>
      )}
      {result?.error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger"
        >
          {result.error}
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)_auto]">
        <input
          type="email"
          required
          value={studentEmail}
          onChange={(event) => setStudentEmail(event.target.value)}
          placeholder="student@example.com"
          aria-label="Student email"
          className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
        />
        <select
          value={relationship}
          onChange={(event) => setRelationship(event.target.value)}
          aria-label="Relationship"
          className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
        >
          {["Mother", "Father", "Guardian", "Other"].map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Link2 className="h-4 w-4" />
          )}
          Request link
        </button>
      </div>
    </form>
  );
}
