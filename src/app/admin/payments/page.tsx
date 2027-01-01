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
import { AdminTable } from "@/components/admin/AdminTable";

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
        <AdminTable
          rows={data.payments}
          getKey={(row) => row.id}
          empty={<p className="text-sm text-ink-muted">No transactions yet.</p>}
          columns={[
            {
              key: "student",
              header: "Student",
              render: (row) => (
                <span className="text-xs">
                  {row.studentName ?? row.student_id.slice(0, 8)}
                </span>
              ),
            },
            {
              key: "tutor",
              header: "Tutor",
              render: (row) => (
                <span className="text-xs">
                  {row.tutorName ?? row.tutor_id.slice(0, 8)}
                </span>
              ),
            },
            {
              key: "fee",
              header: "Lesson fee",
              render: (row) => (
                <span className="font-mono text-xs">
                  ${row.agreed_lesson_fee_usd}
                </span>
              ),
            },
            {
              key: "charged",
              header: "Charged",
              render: (row) => (
                <span className="font-mono text-xs">
                  ${row.total_charged_usd}
                </span>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (row) => <StatusBadge status={row.status} />,
            },
            {
              key: "reference",
              header: "Reference",
              render: (row) => (
                <span className="font-mono text-[11px] text-ink-muted">
                  {row.provider_reference ?? "—"}
                </span>
              ),
            },
          ]}
        />
      </AdminSection>
    </>
  );
}
