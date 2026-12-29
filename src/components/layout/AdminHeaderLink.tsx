"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { hasAdminRole } from "@/lib/auth/admin-access";

const FOCUS_RING =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-text focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

/**
 * Renders an Admin link only for signed-in users with an active admin role.
 * Everyone else sees nothing. The route itself is independently protected by
 * the server-side admin layout.
 */
export function AdminHeaderLink({
  variant = "desktop",
}: {
  variant?: "desktop" | "mobile";
}) {
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();

  // Re-check on every route change: the header persists across client-side
  // navigation, so a one-time mount check would miss the post-login redirect.
  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active || !user) return;
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role, status")
        .eq("user_id", user.id);
      if (active) {
        setIsAdmin(
          hasAdminRole(
            (roles ?? []) as Array<{ role: string; status: string }>
          )
        );
      }
    })();

    return () => {
      active = false;
    };
  }, [pathname]);

  if (!isAdmin) return null;

  if (variant === "mobile") {
    return (
      <Link
        href="/admin"
        className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-base font-semibold text-primary-text hover:bg-canvas-muted ${FOCUS_RING}`}
      >
        <ShieldCheck className="h-4 w-4" />
        Admin Console
      </Link>
    );
  }

  return (
    <Link
      href="/admin"
      className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg border border-primary/30 bg-primary-soft px-3 text-sm font-semibold text-primary-on-soft hover:bg-primary-soft/80 ${FOCUS_RING}`}
    >
      <ShieldCheck className="h-4 w-4" />
      Admin
    </Link>
  );
}
