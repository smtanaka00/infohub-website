"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AppRole } from "@/lib/auth/roles";

const REGISTRATION_ROLES: { value: AppRole; label: string }[] = [
  { value: "student", label: "Student (Free)" },
  { value: "parent", label: "Parent / Guardian" },
  { value: "tutor", label: "Tutor (0% Commission)" },
  { value: "champion", label: "Opportunity Champion (Teacher)" },
  { value: "host_individual", label: "Individual / Family Host (Volunteer)" },
  { value: "host_institution", label: "Church / Institutional Host (Volunteer)" },
  { value: "coordinator", label: "Host Families Volunteer Coordinator" },
];

/**
 * Where each role should land straight after signup so onboarding starts
 * immediately instead of dumping everyone on a generic dashboard.
 */
const ROLE_DESTINATIONS: Record<
  AppRole,
  { href: string; cta: string; next: string }
> = {
  student: {
    href: "/dashboard",
    cta: "Go to Dashboard",
    next: "your student workspace",
  },
  parent: {
    href: "/dashboard",
    cta: "Go to Dashboard",
    next: "your parent workspace",
  },
  tutor: {
    href: "/portal/tutor",
    cta: "Continue tutor setup",
    next: "your tutor profile, availability and payout details",
  },
  champion: {
    href: "/portal/champions",
    cta: "Continue champion setup",
    next: "your school details and first referral",
  },
  host_individual: {
    href: "/portal/host-families",
    cta: "Continue host setup",
    next: "your host family application",
  },
  host_institution: {
    href: "/portal/host-families",
    cta: "Continue host setup",
    next: "your institution application",
  },
  coordinator: {
    href: "/portal/host-families",
    cta: "Continue coordinator setup",
    next: "your coordinator application",
  },
  donor: {
    href: "/portal/donors",
    cta: "Open donor portal",
    next: "the donor portal",
  },
  admin_content: { href: "/admin", cta: "Open Admin Console", next: "the admin console" },
  admin_programme: { href: "/admin", cta: "Open Admin Console", next: "the admin console" },
  admin_tutor_verification: {
    href: "/admin",
    cta: "Open Admin Console",
    next: "the admin console",
  },
  admin_finance: { href: "/admin", cta: "Open Admin Console", next: "the admin console" },
  super_admin: { href: "/admin", cta: "Open Admin Console", next: "the admin console" },
};

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AppRole>("student");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const destination = ROLE_DESTINATIONS[role] ?? ROLE_DESTINATIONS.student;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
          destination.href
        )}`,
        data: {
          full_name: fullName,
          requested_role: role,
        },
      },
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    // When email confirmations are disabled (local dev or auto-confirm
    // projects) signUp returns a live session; send the member straight to
    // their role's onboarding instead of making them hunt for it.
    if (data.session) {
      setSignedIn(true);
      router.push(destination.href);
      router.refresh();
    } else {
      setDone(true);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Badge variant="secondary">Free Registration</Badge>
      <h1 className="mt-4 font-display text-3xl font-extrabold text-ink">
        Create your Info Hub account
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Start with your primary role—one central account supports multiple
        roles as you grow.
      </p>

      {signedIn ? (
        <div className="mt-6 rounded-2xl border border-primary/30 bg-primary-soft p-6">
          <CheckCircle2 className="h-7 w-7 text-primary-text" />
          <h2 className="mt-3 font-display text-xl font-bold text-ink">
            Account created
          </h2>
          <p className="mt-2 text-sm text-ink-on-soft">
            You are signed in as{" "}
            <span className="font-semibold text-ink">{email}</span>. Next, finish{" "}
            {destination.next}.
          </p>
          <Link
            href={destination.href}
            className="mt-4 inline-block min-h-11 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white"
          >
            {destination.cta}
          </Link>
        </div>
      ) : done ? (
        <div className="mt-6 rounded-2xl border border-primary/30 bg-primary-soft p-6">
          <CheckCircle2 className="h-7 w-7 text-primary-text" />
          <h2 className="mt-3 font-display text-xl font-bold text-ink">
            Check your email to confirm
          </h2>
          <p className="mt-2 text-sm text-ink-on-soft">
            We sent a verification link to{" "}
            <span className="font-semibold text-ink">{email}</span>. Once
            confirmed, you will continue straight to {destination.next}.
          </p>
          <Link
            href="/login"
            className="mt-4 inline-block min-h-11 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white"
          >
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-4 rounded-2xl border border-line bg-surface p-6"
        >
          {error && (
            <div role="alert" className="rounded-xl border border-secondary/30 bg-secondary-soft p-3 text-xs font-medium text-secondary-on-soft">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="reg-name"
              className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Tatenda Moyo"
              className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="reg-role"
              className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Primary Role
            </label>
            <select
              id="reg-role"
              value={role}
              onChange={(e) => setRole(e.target.value as AppRole)}
              className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
            >
              {REGISTRATION_ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Password (min 8 chars)
            </label>
            <input
              id="reg-password"
              type="password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>
      )}

      <p className="mt-5 text-center text-sm text-ink-muted">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-primary-text underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
