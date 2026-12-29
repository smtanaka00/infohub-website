import {
  getAdminUser,
  hasAnyRole,
  ROLE_SUPER_ADMIN,
} from "@/lib/auth/admin";
import { getAdminData } from "@/lib/data/admin";
import {
  AdminNotice,
  AdminRestricted,
  AdminSection,
  StatusBadge,
} from "@/components/admin/AdminChrome";
import { AdminActionForm } from "@/components/admin/AdminActionForm";

export const instant = false;

export default async function AdminRolesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const [user, params] = await Promise.all([getAdminUser(), searchParams]);
  if (!user) return null;
  if (!hasAnyRole(user, ROLE_SUPER_ADMIN)) {
    return (
      <AdminRestricted message="Only a super administrator can manage roles." />
    );
  }

  const data = await getAdminData(user);
  const rows = [...data.roles].sort((a, b) => {
    if (a.status === "pending" && b.status !== "pending") return -1;
    if (b.status === "pending" && a.status !== "pending") return 1;
    return a.role.localeCompare(b.role);
  });

  return (
    <>
      <AdminNotice notice={params.notice} />
      <AdminSection
        title="Role assignments"
        description="Activate pending self-service roles, suspend, or revoke access. Administrator roles should only be granted to trusted staff."
      >
        {rows.length === 0 ? (
          <p className="text-sm text-ink-muted">No role rows found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="py-2 pr-3 font-mono">User</th>
                  <th className="py-2 pr-3 font-mono">Role</th>
                  <th className="py-2 pr-3 font-mono">Status</th>
                  <th className="py-2 pr-3 font-mono">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-line/70">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-ink">
                        {row.profile?.full_name ?? "Unknown user"}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {row.profile?.email ?? row.user_id}
                      </p>
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs">{row.role}</td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-wrap gap-1.5">
                        {row.status !== "active" && (
                          <AdminActionForm
                            entity="role"
                            id={row.id}
                            role={row.role}
                            status="active"
                            returnTo="/admin/roles"
                            label="Activate"
                            variant="primary"
                          />
                        )}
                        {row.status !== "suspended" && (
                          <AdminActionForm
                            entity="role"
                            id={row.id}
                            role={row.role}
                            status="suspended"
                            returnTo="/admin/roles"
                            label="Suspend"
                          />
                        )}
                        {row.status !== "revoked" && (
                          <AdminActionForm
                            entity="role"
                            id={row.id}
                            role={row.role}
                            status="revoked"
                            returnTo="/admin/roles"
                            label="Revoke"
                            variant="danger"
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminSection>
    </>
  );
}
