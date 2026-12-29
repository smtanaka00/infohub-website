import {
  getAdminUser,
  hasAnyRole,
  ROLE_ADMIN_FINANCE,
} from "@/lib/auth/admin";
import { getAdminData } from "@/lib/data/admin";
import {
  AdminNotice,
  AdminRestricted,
  AdminSection,
  StatusBadge,
} from "@/components/admin/AdminChrome";

export const instant = false;

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const [user, params] = await Promise.all([getAdminUser(), searchParams]);
  if (!user) return null;
  if (!hasAnyRole(user, ROLE_ADMIN_FINANCE)) {
    return (
      <AdminRestricted message="Only a finance administrator can view payments." />
    );
  }

  const data = await getAdminData(user);

  return (
    <>
      <AdminNotice notice={params.notice} />
      <AdminSection
        title="Payment transactions"
        description="Read-only reconciliation view. EcoCash collection and payout calls remain gated until merchant approval."
      >
        {data.payments.length === 0 ? (
          <p className="text-sm text-ink-muted">No transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="py-2 pr-3 font-mono">Student</th>
                  <th className="py-2 pr-3 font-mono">Tutor</th>
                  <th className="py-2 pr-3 font-mono">Lesson fee</th>
                  <th className="py-2 pr-3 font-mono">Charged</th>
                  <th className="py-2 pr-3 font-mono">Status</th>
                  <th className="py-2 pr-3 font-mono">Reference</th>
                </tr>
              </thead>
              <tbody>
                {data.payments.map((row) => (
                  <tr key={row.id} className="border-b border-line/70">
                    <td className="py-3 pr-3 text-xs">
                      {row.studentName ?? row.student_id.slice(0, 8)}
                    </td>
                    <td className="py-3 pr-3 text-xs">
                      {row.tutorName ?? row.tutor_id.slice(0, 8)}
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs">
                      ${row.agreed_lesson_fee_usd}
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs">
                      ${row.total_charged_usd}
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-3 pr-3 font-mono text-[11px] text-ink-muted">
                      {row.provider_reference ?? "—"}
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
