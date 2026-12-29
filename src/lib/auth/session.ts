import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AppRole } from "@/lib/auth/roles";

export interface SessionProfile {
  id: string;
  full_name: string;
  email: string;
  city_town: string | null;
  province: string | null;
  country: string | null;
  mobile_number: string | null;
}

export interface SessionRole {
  role: AppRole;
  status: "pending" | "active" | "suspended" | "revoked";
}

export interface SessionUser {
  id: string;
  email: string;
  profile: SessionProfile | null;
  roles: SessionRole[];
}

/**
 * Reads the current Supabase user together with the profile and role rows.
 * Returns null when Supabase is not configured or nobody is signed in, so
 * pages can keep their public/preview fallback.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: profile }, { data: roles }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, city_town, province, country, mobile_number")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_roles")
      .select("role, status")
      .eq("user_id", user.id),
  ]);

  return {
    id: user.id,
    email: user.email ?? profile?.email ?? "",
    profile: (profile as SessionProfile | null) ?? null,
    roles: (roles as SessionRole[] | null) ?? [],
  };
}

export function activeRoleIds(user: SessionUser | null): AppRole[] {
  return (user?.roles ?? [])
    .filter((entry) => entry.status === "active")
    .map((entry) => entry.role);
}

export function pendingRoleIds(user: SessionUser | null): AppRole[] {
  return (user?.roles ?? [])
    .filter((entry) => entry.status === "pending")
    .map((entry) => entry.role);
}

export function hasRole(user: SessionUser | null, role: AppRole): boolean {
  return activeRoleIds(user).includes(role);
}
