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

export default async function AdminReferralsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const [user, params] = await Promise.all([getAdminUser(), searchParams]);
  if (!user) return null;
  if (!hasAnyRole(user, ROLE_ADMIN_PROGRAMME)) {
    return (
      <AdminRestricted message="Only a programme administrator can review referrals." />
    );
  }

  const data = await getAdminData(user);

  return (
    <>
      <AdminNotice notice={params.notice} />
      <AdminSection
        title="Confidential referrals"
        description="Verified and matched referrals appear anonymously in the donor portal. Never share student identities with donors."
      >
        <AdminTable
          rows={data.referrals}
          getKey={(row) => row.id}
          empty={<p className="text-sm text-ink-muted">No referrals yet.</p>}
          columns={[
            {
              key: "reference",
              header: "Reference",
              render: (row) => (
                <span className="font-mono text-xs">
                  {row.student_reference_code}
                </span>
              ),
            },
            {
              key: "school",
              header: "School / level",
              render: (row) => (
                <span className="text-xs text-ink-muted">
                  {row.school_name}
                  <br />
                  {row.academic_level}
                </span>
              ),
            },
            {
              key: "category",
              header: "Category",
              render: (row) => (
                <span className="text-xs text-ink-muted">
                  {row.assistance_category}
                </span>
              ),
            },
            {
              key: "amount",
              header: "Amount",
              render: (row) => (
                <span className="font-mono text-xs">
                  {row.estimated_amount_usd === null
                    ? "—"
                    : `$${row.estimated_amount_usd}`}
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
                  {row.verification_status !== "under_review" && (
                    <AdminActionForm
                      entity="referral"
                      id={row.id}
                      status="under_review"
                      returnTo="/admin/referrals"
                      label="Under review"
                    />
                  )}
                  {row.verification_status !== "verified" && (
                    <AdminActionForm
                      entity="referral"
                      id={row.id}
                      status="verified"
                      returnTo="/admin/referrals"
                      label="Verify"
                      variant="primary"
                    />
                  )}
                  {row.verification_status === "verified" && (
                    <AdminActionForm
                      entity="referral"
                      id={row.id}
                      status="matched"
                      returnTo="/admin/referrals"
                      label="Mark matched"
                    />
                  )}
                  {!["declined", "matched"].includes(
                    row.verification_status
                  ) && (
                    <AdminActionForm
                      entity="referral"
                      id={row.id}
                      status="declined"
                      returnTo="/admin/referrals"
                      label="Decline"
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
