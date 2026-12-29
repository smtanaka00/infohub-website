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
        {rows.length === 0 ? (
          <p className="text-sm text-ink-muted">No champion profiles yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="py-2 pr-3 font-mono">Champion</th>
                  <th className="py-2 pr-3 font-mono">School</th>
                  <th className="py-2 pr-3 font-mono">Status</th>
                  <th className="py-2 pr-3 font-mono">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-line/70">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-ink">
                        {row.profile?.full_name ?? "Unknown champion"}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {row.profile?.email ?? row.user_id}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-xs text-ink-muted">
                      {row.school_name}
                      <br />
                      {row.district}, {row.province}
                      <br />
                      {row.position_title}
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-3 pr-3">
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
