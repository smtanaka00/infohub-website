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
import { AdminTable } from "@/components/admin/AdminTable";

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
        <AdminTable
          rows={rows}
          getKey={(row) => row.id}
          empty={<p className="text-sm text-ink-muted">No role rows found.</p>}
          columns={[
            {
              key: "user",
              header: "User",
              render: (row) => (
                <div>
                  <p className="font-semibold text-ink">
                    {row.profile?.full_name ?? "Unknown user"}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {row.profile?.email ?? row.user_id}
                  </p>
                </div>
              ),
            },
            {
              key: "role",
              header: "Role",
              render: (row) => (
                <span className="font-mono text-xs">{row.role}</span>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (row) => <StatusBadge status={row.status} />,
            },
            {
              key: "actions",
              header: "Actions",
              render: (row) => (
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
              ),
            },
          ]}
        />
      </AdminSection>
    </>
  );
}
