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
        {rows.length === 0 ? (
          <p className="text-sm text-ink-muted">No tutor profiles yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="py-2 pr-3 font-mono">Tutor</th>
                  <th className="py-2 pr-3 font-mono">Subjects</th>
                  <th className="py-2 pr-3 font-mono">Rate</th>
                  <th className="py-2 pr-3 font-mono">Status</th>
                  <th className="py-2 pr-3 font-mono">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-line/70 align-top">
                    <td className="py-3 pr-3">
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
                    </td>
                    <td className="py-3 pr-3 text-xs text-ink-muted">
                      {row.subjects.join(", ") || "—"}
                      <br />
                      {row.curricula.join(", ")}
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs">
                      ${row.hourly_rate_usd}/hr
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={row.verification_status} />
                      {!row.is_accepting_bookings && (
                        <p className="mt-1 text-[11px] text-ink-muted">
                          bookings paused
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-3">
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
                          label={row.is_accepting_bookings ? "Pause bookings" : "Resume bookings"}
                        />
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
