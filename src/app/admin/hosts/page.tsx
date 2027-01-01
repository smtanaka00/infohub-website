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
        <AdminTable
          rows={hosts}
          getKey={(row) => row.id}
          empty={<p className="text-sm text-ink-muted">No host profiles yet.</p>}
          columns={[
            {
              key: "host",
              header: "Host",
              render: (row) => (
                <div>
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
                </div>
              ),
            },
            {
              key: "location",
              header: "Location",
              render: (row) => (
                <span className="text-xs text-ink-muted">
                  {row.city_town}, {row.province}
                </span>
              ),
            },
            {
              key: "address",
              header: "Private address",
              render: (row) => (
                <span className="text-xs text-ink-muted">
                  {row.private_address}
                </span>
              ),
            },
            {
              key: "capacity",
              header: "Capacity",
              render: (row) => (
                <span className="text-xs">
                  {row.capacity} · {row.accommodation_type}
                </span>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (row) => (
                <StatusBadge status={row.verification_status} />
              ),
            },
            {
              key: "actions",
              header: "Actions",
              render: (row) => (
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
              ),
            },
          ]}
        />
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
