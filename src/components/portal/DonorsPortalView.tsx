"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { commitDonation } from "@/app/actions/donors";
import type { ActionState } from "@/lib/actions/types";
import type { DonorData } from "@/lib/data/donors";

interface DonorsPortalViewProps {
  signedIn: boolean;
  data: DonorData;
  userName: string | null;
}

export function DonorsPortalView({
  signedIn,
  data,
  userName,
}: DonorsPortalViewProps) {
  const router = useRouter();
  const [committed, setCommitted] = useState<string[]>(
    data.commitments
      .map((commitment) => commitment.caseCode)
      .filter((code): code is string => Boolean(code))
  );
  const [result, setResult] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  const commit = (referralId: string, amount: number) => {
    const formData = new FormData();
    formData.set("referralId", referralId);
    formData.set("amount", String(amount));
    startTransition(async () => {
      const response = await commitDonation(formData);
      setResult(response);
      if (response.ok) {
        setCommitted((previous) => [...previous, referralId]);
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
        <div className="text-sm">
          <p className="font-semibold text-ink">
            {userName ?? "Donor / Sponsor"}
          </p>
          <p className="text-xs text-ink-muted">
            {data.donor
              ? `${data.donor.organisation} · ${
                  data.donor.isVerified
                    ? "verified"
                    : "verification pending"
                }`
              : signedIn
                ? "No donor profile yet — committing creates one for verification."
                : "Sign in to commit support."}
          </p>
        </div>
        <Badge
          variant={data.donor?.isVerified ? "primary" : "neutral"}
        >
          {data.donor?.isVerified
            ? "Verified donor"
            : data.donor
              ? "Pending verification"
              : "Anonymised cases"}
        </Badge>
      </div>

      {result?.message && (
        <div className="rounded-xl border border-primary/30 bg-primary-soft p-3.5 text-xs text-ink-on-soft">
          {result.message}
        </div>
      )}
      {result?.error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-xs font-medium text-danger"
        >
          {result.error}
        </div>
      )}

      {data.cases.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-sm text-ink-muted">
          No verified student cases are published right now. Check back soon.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          {data.cases.map((item) => {
            const isCommitted =
              committed.includes(item.code) || committed.includes(item.id);
            const amount = item.amountUsd ?? 0;
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="neutral">{item.code}</Badge>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-primary-text">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-xs text-secondary-text">
                    {item.category} · {item.province}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-ink">
                    ${amount} USD Needed
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-ink-muted">
                    {item.level}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    Verified by an Opportunity Champion and anonymised for donor
                    matching. Student identities and school details stay
                    private.
                  </p>
                </div>

                <div className="mt-5 border-t border-line pt-4">
                  {isCommitted ? (
                    <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-primary-text">
                      <CheckCircle2 className="h-4 w-4" />
                      Commitment Recorded
                    </div>
                  ) : !signedIn ? (
                    <Link
                      href="/login"
                      className="flex min-h-11 w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
                    >
                      Sign In to Commit ${amount}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => commit(item.id, amount)}
                      disabled={pending}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
                    >
                      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                      Commit ${amount} Support
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-lg font-bold text-ink">
          Your commitments
        </h2>
        {data.commitments.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">
            No commitments recorded yet.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {data.commitments.map((commitment) => (
              <li
                key={commitment.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <span className="font-semibold text-ink">
                  {commitment.caseCode ?? "Verified case"} · $
                  {commitment.amountUsd}
                </span>
                <Badge variant="neutral">{commitment.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
