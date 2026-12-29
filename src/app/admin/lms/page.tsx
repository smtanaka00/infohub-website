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
import { AdminSubmitButton } from "@/components/admin/AdminSubmitButton";
import { adminUpdate } from "@/app/actions/admin";

export const instant = false;

export default async function AdminLmsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const [user, params] = await Promise.all([getAdminUser(), searchParams]);
  if (!user) return null;
  if (!hasAnyRole(user, ROLE_ADMIN_PROGRAMME)) {
    return (
      <AdminRestricted message="Only a programme administrator can manage enrolments." />
    );
  }

  const data = await getAdminData(user);

  return (
    <>
      <AdminNotice notice={params.notice} />
      <AdminSection
        title="Activate a paid enrolment"
        description="Confirm offline payment first. Active + payment-verified unlocks the learning portal immediately."
      >
        {data.programmes.length === 0 ? (
          <p className="text-sm text-ink-muted">No active programmes.</p>
        ) : (
          <form
            action={adminUpdate}
            className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
          >
            <input type="hidden" name="entity" value="enrolment" />
            <input type="hidden" name="status" value="active" />
            <input type="hidden" name="returnTo" value="/admin/lms" />
            <input
              name="studentEmail"
              type="email"
              required
              placeholder="student@example.com"
              aria-label="Student email"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
            />
            <select
              name="programmeSlug"
              required
              aria-label="Programme"
              className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
            >
              {data.programmes.map((programme) => (
                <option key={programme.slug} value={programme.slug}>
                  {programme.title} · {programme.cohort_label}
                </option>
              ))}
            </select>
            <AdminSubmitButton variant="primary">
              Activate enrolment
            </AdminSubmitButton>
          </form>
        )}
      </AdminSection>

      <AdminSection
        title="Enrolments"
        description="Revoking an enrolment locks the learning portal on the next request."
      >
        {data.enrolments.length === 0 ? (
          <p className="text-sm text-ink-muted">No enrolments yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="py-2 pr-3 font-mono">Student</th>
                  <th className="py-2 pr-3 font-mono">Programme</th>
                  <th className="py-2 pr-3 font-mono">Status</th>
                  <th className="py-2 pr-3 font-mono">Payment</th>
                  <th className="py-2 pr-3 font-mono">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.enrolments.map((row) => (
                  <tr key={row.id} className="border-b border-line/70">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-ink">
                        {row.student?.full_name ?? "Unknown student"}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {row.student?.email ?? row.student_id}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-xs text-ink-muted">
                      {row.programmeTitle ?? row.programme_id}
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-3 pr-3 text-xs">
                      {row.payment_verified ? "verified" : "pending"}
                    </td>
                    <td className="py-3 pr-3">
                      {row.status !== "revoked" && (
                        <AdminActionForm
                          entity="enrolment"
                          status="revoked"
                          returnTo="/admin/lms"
                          label="Revoke"
                          variant="danger"
                          extra={{
                            studentEmail: row.student?.email ?? "",
                            programmeSlug: row.programmeSlug ?? "",
                          }}
                        />
                      )}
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
