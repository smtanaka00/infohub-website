import {
  getAdminUser,
  hasAnyRole,
  ROLE_ADMIN_PROGRAMME,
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

export default async function AdminChampionsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const [user, params] = await Promise.all([getAdminUser(), searchParams]);
  if (!user) return null;
  if (!hasAnyRole(user, ROLE_ADMIN_PROGRAMME)) {
    return (
      <AdminRestricted message="Only a programme administrator can review champions." />
    );
  }

  const data = await getAdminData(user);
  const rows = [...data.champions].sort((a, b) =>
    a.status === "pending" && b.status !== "pending"
      ? -1
      : b.status === "pending" && a.status !== "pending"
        ? 1
        : a.created_at.localeCompare(b.created_at)
  );

  return (
    <>
      <AdminNotice notice={params.notice} />
      <AdminSection
        title="Opportunity Champions"
        description="Approve teachers before their referrals enter the donor-matching pipeline."
      >
        <AdminTable
          rows={rows}
          getKey={(row) => row.id}
          empty={
            <p className="text-sm text-ink-muted">No champion profiles yet.</p>
          }
          columns={[
            {
              key: "champion",
              header: "Champion",
              render: (row) => (
                <div>
                  <p className="font-semibold text-ink">
                    {row.profile?.full_name ?? "Unknown champion"}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {row.profile?.email ?? row.user_id}
                  </p>
                </div>
              ),
            },
            {
              key: "school",
              header: "School",
              render: (row) => (
                <span className="text-xs text-ink-muted">
                  {row.school_name}
                  <br />
                  {row.district}, {row.province}
                  <br />
                  {row.position_title}
                </span>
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
                  {row.status !== "approved" && (
                    <AdminActionForm
                      entity="champion"
                      id={row.id}
                      status="approved"
                      returnTo="/admin/champions"
                      label="Approve"
                      variant="primary"
                    />
                  )}
                  {row.status !== "suspended" && (
                    <AdminActionForm
                      entity="champion"
                      id={row.id}
                      status="suspended"
                      returnTo="/admin/champions"
                      label="Suspend"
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
