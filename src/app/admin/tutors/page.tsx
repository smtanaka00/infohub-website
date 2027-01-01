import {
  getAdminUser,
  hasAnyRole,
  ROLE_ADMIN_TUTOR,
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

export default async function AdminTutorsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const [user, params] = await Promise.all([getAdminUser(), searchParams]);
  if (!user) return null;
  if (!hasAnyRole(user, ROLE_ADMIN_TUTOR)) {
    return (
      <AdminRestricted message="Only a tutor verification administrator can review tutors." />
    );
  }

  const data = await getAdminData(user);
  const rows = [...data.tutors].sort((a, b) => {
    if (a.verification_status === "pending" && b.verification_status !== "pending") return -1;
    if (b.verification_status === "pending" && a.verification_status !== "pending") return 1;
    return a.created_at.localeCompare(b.created_at);
  });

  return (
    <>
      <AdminNotice notice={params.notice} />
      <AdminSection
        title="Tutor verification"
        description="Approve qualified tutors before they appear in the public marketplace. Only verified tutors can receive bookings."
      >
        <AdminTable
          rows={rows}
          getKey={(row) => row.id}
          empty={<p className="text-sm text-ink-muted">No tutor profiles yet.</p>}
          columns={[
            {
              key: "tutor",
              header: "Tutor",
              render: (row) => (
                <div>
                  <p className="font-semibold text-ink">
                    {row.profile?.full_name ?? "Unknown tutor"}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {row.profile?.email ?? row.user_id}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {[row.profile?.city_town, row.profile?.province]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              ),
            },
            {
              key: "subjects",
              header: "Subjects",
              render: (row) => (
                <span className="text-xs text-ink-muted">
                  {row.subjects.join(", ") || "—"}
                  <br />
                  {row.curricula.join(", ")}
                </span>
              ),
            },
            {
              key: "rate",
              header: "Rate",
              render: (row) => (
                <span className="font-mono text-xs">
                  ${row.hourly_rate_usd}/hr
                </span>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (row) => (
                <div>
                  <StatusBadge status={row.verification_status} />
                  {!row.is_accepting_bookings && (
                    <p className="mt-1 text-[11px] text-ink-muted">
                      bookings paused
                    </p>
                  )}
                </div>
              ),
            },
            {
              key: "actions",
              header: "Actions",
              render: (row) => (
                <div className="flex flex-wrap gap-1.5">
                  {row.verification_status !== "verified" && (
                    <AdminActionForm
                      entity="tutor"
                      id={row.id}
                      status="verified"
                      returnTo="/admin/tutors"
                      label="Verify"
                      variant="primary"
                    />
                  )}
                  {row.verification_status !== "rejected" && (
                    <AdminActionForm
                      entity="tutor"
                      id={row.id}
                      status="rejected"
                      returnTo="/admin/tutors"
                      label="Reject"
                      variant="danger"
                    />
                  )}
                  {row.verification_status === "verified" && (
                    <AdminActionForm
                      entity="tutor"
                      id={row.id}
                      status="suspended"
                      returnTo="/admin/tutors"
                      label="Suspend"
                    />
                  )}
                  <AdminActionForm
                    entity="tutor_accepting"
                    id={row.id}
                    value={row.is_accepting_bookings ? "false" : "true"}
                    returnTo="/admin/tutors"
                    label={
                      row.is_accepting_bookings
                        ? "Pause bookings"
                        : "Resume bookings"
                    }
                  />
                </div>
              ),
            },
          ]}
        />
      </AdminSection>
    </>
  );
}
