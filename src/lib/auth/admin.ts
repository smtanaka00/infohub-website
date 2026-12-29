import {
  activeRoleIds,
  getSessionUser,
  type SessionUser,
} from "@/lib/auth/session";
import type { AppRole } from "@/lib/auth/roles";

export const ADMIN_ROLES: AppRole[] = [
  "admin_content",
  "admin_programme",
  "admin_tutor_verification",
  "admin_finance",
  "super_admin",
];

export const ROLE_ADMIN_CONTENT: AppRole[] = ["admin_content", "super_admin"];
export const ROLE_ADMIN_PROGRAMME: AppRole[] = [
  "admin_programme",
  "super_admin",
];
export const ROLE_ADMIN_TUTOR: AppRole[] = [
  "admin_tutor_verification",
  "super_admin",
];
export const ROLE_ADMIN_FINANCE: AppRole[] = ["admin_finance", "super_admin"];
export const ROLE_SUPER_ADMIN: AppRole[] = ["super_admin"];

export function hasAnyRole(user: SessionUser | null, roles: AppRole[]): boolean {
  if (!user) return false;
  const active = activeRoleIds(user);
  return roles.some((role) => active.includes(role));
}

export function isAdmin(user: SessionUser | null): boolean {
  return hasAnyRole(user, ADMIN_ROLES);
}

export async function getAdminUser(): Promise<SessionUser | null> {
  const user = await getSessionUser();
  return isAdmin(user) ? user : null;
}

export async function requireAdmin(
  roles: AppRole[]
): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (!user) return null;
  return hasAnyRole(user, roles) ? user : null;
}
