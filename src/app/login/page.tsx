"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { isAdminRole } from "@/lib/auth/admin-access";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setLoading(false);
      setError(authError.message);
      return;
    }

    // Admins land directly in the operations console; everyone else keeps
    // the standard dashboard. The route remains server-protected.
    let destination = "/dashboard";
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role, status")
        .eq("user_id", user.id);
      if (
        (roles ?? []).some(
          (row) => row.status === "active" && isAdminRole(row.role)
        )
      ) {
        destination = "/admin";
      }
    }

    setLoading(false);
    router.push(destination);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Badge variant="primary">Info Hub Portal</Badge>
      <h1 className="mt-4 font-display text-3xl font-extrabold text-ink">
        Sign in to your account
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        One central account for students, parents, tutors, Opportunity
        Champions, and Host Families.
      </p>

      {!configured && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-accent/50 bg-accent-soft p-4 text-xs text-ink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-secondary-text" />
          <span>
            Supabase environment variables are not set yet. You can still
            preview role workspaces in{" "}
            <Link href="/dashboard" className="font-semibold underline">
              /dashboard
            </Link>
            .
          </span>
        </div>
      )}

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
            htmlFor="login-email"
            className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            Email Address
          </label>
          <input
            id="login-email"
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
            htmlFor="login-password"
            className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <div className="text-right">
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-primary-text hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
        >
          <Lock className="h-4 w-4" />
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-muted">
        New to Info Hub?{" "}
        <Link href="/register" className="font-semibold text-primary-text underline">
          Create a free account
        </Link>
      </p>
    </div>
  );
}
