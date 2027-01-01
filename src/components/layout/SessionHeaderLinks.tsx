"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn, ShieldCheck, UserRound } from "lucide-react";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { hasAdminRole } from "@/lib/auth/admin-access";

const FOCUS_RING =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-text focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

interface HeaderUser {
  name: string;
  email: string;
}

/**
 * Session-aware header links.
 *
 * Signed-out visitors get a Sign In link; signed-in members get their account
 * (profile, password, deletion) one click away. The Admin link is rendered
 * only for accounts with an active admin role. Re-checks on navigation and on
 * auth state changes so it updates immediately after login/sign-out.
 */
export function SessionHeaderLinks({
  variant = "desktop",
}: {
  variant?: "desktop" | "mobile";
}) {
  const pathname = usePathname();
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checked, setChecked] = useState(!isSupabaseConfigured());

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const load = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!active) return;

      if (!authUser) {
        setUser(null);
        setIsAdmin(false);
        setChecked(true);
        return;
      }

      const [{ data: profile }, { data: roles }] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name")
          .eq("id", authUser.id)
          .maybeSingle(),
        supabase
          .from("user_roles")
          .select("role, status")
          .eq("user_id", authUser.id),
      ]);
      if (!active) return;

      setUser({
        name:
          (profile?.full_name as string | null) ||
          authUser.email?.split("@")[0] ||
          "Account",
        email: authUser.email ?? "",
      });
      setIsAdmin(
        hasAdminRole(
          (roles ?? []) as Array<{ role: string; status: string }>
        )
      );
      setChecked(true);
    };

    void load();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      // Defer the Supabase calls out of the auth callback to avoid the
      // documented deadlock when awaiting auth methods inside it.
      setTimeout(() => {
        void load();
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [pathname]);

  if (!checked) return null;

  const firstName = user?.name.split(" ")[0] || "Account";

  if (variant === "mobile") {
    return (
      <>
        {user ? (
          <Link
            href="/account"
            className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-base font-medium text-ink hover:bg-canvas-muted ${FOCUS_RING}`}
          >
            <UserRound className="h-4 w-4" />
            Account
          </Link>
        ) : (
          <Link
            href="/login"
            className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-base font-medium text-ink hover:bg-canvas-muted ${FOCUS_RING}`}
          >
            <LogIn className="h-4 w-4" />
            Sign In
          </Link>
        )}
        {isAdmin && (
          <Link
            href="/admin"
            className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-base font-semibold text-primary-text hover:bg-canvas-muted ${FOCUS_RING}`}
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Console
          </Link>
        )}
      </>
    );
  }

  return (
    <>
      {isAdmin && (
        <Link
          href="/admin"
          aria-label="Open the admin console"
          title="Admin console"
          className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border border-primary/30 bg-primary-soft text-primary-on-soft hover:bg-primary-soft/80 ${FOCUS_RING}`}
        >
          <ShieldCheck className="h-4 w-4" />
        </Link>
      )}
      {user ? (
        <Link
          href="/account"
          aria-label="Your account and profile"
          title={`Signed in as ${user.email} — manage your account`}
          className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-sm font-bold uppercase text-primary-text hover:bg-canvas-muted ${FOCUS_RING}`}
        >
          {firstName.slice(0, 1)}
        </Link>
      ) : null}
    </>
  );
}
