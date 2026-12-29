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

export default async function AdminParentLinksPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const [user, params] = await Promise.all([getAdminUser(), searchParams]);
  if (!user) return null;
  if (!hasAnyRole(user, ROLE_ADMIN_PROGRAMME)) {
    return (
      <AdminRestricted message="Only a programme administrator can approve parent links." />
    );
  }

  const data = await getAdminData(user);
  const rows = [...data.parentLinks].sort((a, b) =>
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
        title="Parent / guardian link requests"
        description="Approve only after the student's consent has been verified. Approval creates a consent-verified link and exposes consented schedules, attendance and rewards."
      >
        {rows.length === 0 ? (
          <p className="text-sm text-ink-muted">No link requests yet.</p>
        ) : (
          <ul className="space-y-3">
            {rows.map((row) => (
              <li
                key={row.id}
                className="rounded-xl border border-line bg-canvas p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">
                      {row.parent?.full_name ?? "Unknown parent"}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {row.parent?.email ?? row.parent_id} wants to link{" "}
                      <span className="font-semibold text-ink">
                        {row.student_email}
                      </span>{" "}
                      ({row.relationship})
                    </p>
                  </div>
                  <StatusBadge status={row.status} />
                </div>

                {row.status === "pending" && (
                  <div className="mt-3 flex flex-wrap items-end gap-2">
                    <AdminActionForm
                      entity="parent_link"
                      id={row.id}
                      status="approved"
                      returnTo="/admin/parent-links"
                      label="Approve link"
                      variant="primary"
                    />
                    <form
                      action={adminUpdate}
                      className="flex flex-wrap items-end gap-2"
                    >
                      <input type="hidden" name="entity" value="parent_link" />
                      <input type="hidden" name="id" value={row.id} />
                      <input type="hidden" name="status" value="rejected" />
                      <input
                        type="hidden"
                        name="returnTo"
                        value="/admin/parent-links"
                      />
                      <input
                        name="notes"
                        placeholder="Reason (optional)"
                        aria-label="Rejection reason"
                        className="rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink"
                      />
                      <AdminSubmitButton variant="danger">
                        Reject
                      </AdminSubmitButton>
                    </form>
                  </div>
                )}
                {row.admin_notes && (
                  <p className="mt-2 text-xs text-ink-muted">
                    Notes: {row.admin_notes}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </AdminSection>
    </>
  );
}
