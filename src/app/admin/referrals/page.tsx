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
        {data.referrals.length === 0 ? (
          <p className="text-sm text-ink-muted">No referrals yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="py-2 pr-3 font-mono">Reference</th>
                  <th className="py-2 pr-3 font-mono">School / level</th>
                  <th className="py-2 pr-3 font-mono">Category</th>
                  <th className="py-2 pr-3 font-mono">Amount</th>
                  <th className="py-2 pr-3 font-mono">Status</th>
                  <th className="py-2 pr-3 font-mono">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.referrals.map((row) => (
                  <tr key={row.id} className="border-b border-line/70 align-top">
                    <td className="py-3 pr-3 font-mono text-xs">
                      {row.student_reference_code}
                    </td>
                    <td className="py-3 pr-3 text-xs text-ink-muted">
                      {row.school_name}
                      <br />
                      {row.academic_level}
                    </td>
                    <td className="py-3 pr-3 text-xs text-ink-muted">
                      {row.assistance_category}
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs">
                      {row.estimated_amount_usd === null
                        ? "—"
                        : `$${row.estimated_amount_usd}`}
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={row.verification_status} />
                    </td>
                    <td className="py-3 pr-3">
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
