import type { AppRole } from "@/lib/auth/roles";

/** Roles that may open the operations console. */
export const ADMIN_ROLE_NAMES: AppRole[] = [
  "admin_content",
  "admin_programme",
  "admin_tutor_verification",
  "admin_finance",
  "super_admin",
];

export function isAdminRole(role: string): boolean {
  return (ADMIN_ROLE_NAMES as string[]).includes(role);
}

/** Client-safe check against the user's own role rows. */
export function hasAdminRole(
  roles: Array<{ role: string; status: string }>
): boolean {
  return roles.some(
    (entry) => entry.status === "active" && isAdminRole(entry.role)
  );
}
