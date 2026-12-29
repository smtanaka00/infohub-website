import type { ReactNode } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export function AdminRestricted({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-line bg-surface p-8 text-center">
      <ShieldAlert className="mx-auto h-8 w-8 text-primary-text" />
      <h1 className="mt-3 font-display text-2xl font-bold text-ink">
        Admin access required
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{message}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link
          href="/login?next=/admin"
          className="inline-flex min-h-11 items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Sign In
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center rounded-xl border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:bg-canvas-muted"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

export function AdminNotice({ notice }: { notice?: string }) {
  if (!notice) return null;
  return (
    <div className="rounded-xl border border-primary/30 bg-primary-soft p-3.5 text-xs text-ink-on-soft">
      {notice}
    </div>
  );
}

export function AdminSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-ink">{title}</h2>
          {description && (
            <p className="mt-1 text-xs text-ink-muted">{description}</p>
          )}
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function AdminStat({
  label,
  value,
  href,
}: {
  label: string;
  value: number | string;
  href?: string;
}) {
  const content = (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <p className="font-display text-2xl font-extrabold text-ink">{value}</p>
      <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
        {label}
      </p>
    </div>
  );
  return href ? (
    <Link href={href} className="block hover:opacity-90">
      {content}
    </Link>
  ) : (
    content
  );
}

export function StatusBadge({
  status,
}: {
  status: string;
}) {
  const tone =
    ["active", "verified", "approved", "matched"].includes(status)
      ? "bg-primary-soft text-primary-on-soft border-primary/20"
      : ["pending", "submitted", "under_review", "in_progress"].includes(
            status
          )
        ? "bg-accent-soft text-accent-strong border-accent/40"
        : ["rejected", "suspended", "revoked", "declined", "closed"].includes(
              status
            )
          ? "bg-danger/10 text-danger border-danger/25"
          : "bg-canvas-muted text-ink-muted border-line";
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${tone}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}
