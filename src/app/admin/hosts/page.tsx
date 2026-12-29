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

export default async function AdminHostsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const [user, params] = await Promise.all([getAdminUser(), searchParams]);
  if (!user) return null;
  if (!hasAnyRole(user, ROLE_ADMIN_PROGRAMME)) {
    return (
      <AdminRestricted message="Only a programme administrator can review hosts." />
    );
  }

  const data = await getAdminData(user);
  const hosts = [...data.hosts].sort((a, b) =>
    a.verification_status === "pending" &&
    b.verification_status !== "pending"
      ? -1
      : b.verification_status === "pending" &&
          a.verification_status !== "pending"
        ? 1
        : a.created_at.localeCompare(b.created_at)
  );

  return (
    <>
      <AdminNotice notice={params.notice} />
      <AdminSection
        title="Host Families"
        description="Private addresses are visible only to authorised programme staff. Approval authorises central matching."
      >
        {hosts.length === 0 ? (
          <p className="text-sm text-ink-muted">No host profiles yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="py-2 pr-3 font-mono">Host</th>
                  <th className="py-2 pr-3 font-mono">Location</th>
                  <th className="py-2 pr-3 font-mono">Private address</th>
                  <th className="py-2 pr-3 font-mono">Capacity</th>
                  <th className="py-2 pr-3 font-mono">Status</th>
                  <th className="py-2 pr-3 font-mono">Actions</th>
                </tr>
              </thead>
              <tbody>
                {hosts.map((row) => (
                  <tr key={row.id} className="border-b border-line/70 align-top">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-ink">
                        {row.profile?.full_name ?? "Unknown host"}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {row.profile?.email ?? row.user_id}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {row.host_category.replaceAll("_", " ")}
                        {row.organisation_name
                          ? ` · ${row.organisation_name}`
                          : ""}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-xs text-ink-muted">
                      {row.city_town}, {row.province}
                    </td>
                    <td className="py-3 pr-3 text-xs text-ink-muted">
                      {row.private_address}
                    </td>
                    <td className="py-3 pr-3 text-xs">
                      {row.capacity} · {row.accommodation_type}
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={row.verification_status} />
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-wrap gap-1.5">
                        {row.verification_status !== "approved" && (
                          <AdminActionForm
                            entity="host"
                            id={row.id}
                            status="approved"
                            returnTo="/admin/hosts"
                            label="Approve"
                            variant="primary"
                          />
                        )}
                        {row.verification_status !== "rejected" && (
                          <AdminActionForm
                            entity="host"
                            id={row.id}
                            status="rejected"
                            returnTo="/admin/hosts"
                            label="Reject"
                            variant="danger"
                          />
                        )}
                        {row.verification_status === "approved" && (
                          <AdminActionForm
                            entity="host"
                            id={row.id}
                            status="suspended"
                            returnTo="/admin/hosts"
                            label="Suspend"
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

      <AdminSection
        title="Volunteer coordinators"
        description="Coordinators recruit hosts and carry out physical site assessments."
      >
        {data.coordinators.length === 0 ? (
          <p className="text-sm text-ink-muted">No coordinator applications.</p>
        ) : (
          <ul className="divide-y divide-line">
            {data.coordinators.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <span>
                  <strong className="text-ink">
                    {row.profile?.full_name ?? row.user_id.slice(0, 8)}
                  </strong>{" "}
                  · {row.assigned_city_town}, {row.assigned_province}
                </span>
                <div className="flex items-center gap-2">
                  <StatusBadge status={row.status} />
                  {row.status !== "approved" && (
                    <AdminActionForm
                      entity="coordinator"
                      id={row.id}
                      status="approved"
                      returnTo="/admin/hosts"
                      label="Approve"
                      variant="primary"
                    />
                  )}
                  {row.status !== "suspended" && (
                    <AdminActionForm
                      entity="coordinator"
                      id={row.id}
                      status="suspended"
                      returnTo="/admin/hosts"
                      label="Suspend"
                      variant="danger"
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </AdminSection>
    </>
  );
}
