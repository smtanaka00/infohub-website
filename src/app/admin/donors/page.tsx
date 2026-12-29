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
import { AdminActionForm } from "@/components/admin/AdminActionForm";

export const instant = false;

export default async function AdminDonorsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const [user, params] = await Promise.all([getAdminUser(), searchParams]);
  if (!user) return null;
  if (!hasAnyRole(user, ROLE_ADMIN_FINANCE)) {
    return (
      <AdminRestricted message="Only a finance administrator can verify donors." />
    );
  }

  const data = await getAdminData(user);

  return (
    <>
      <AdminNotice notice={params.notice} />
      <AdminSection
        title="Donor verification"
        description="Only verified donors can commit to verified anonymised cases."
      >
        {data.donors.length === 0 ? (
          <p className="text-sm text-ink-muted">No donor profiles yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {data.donors.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-ink">
                    {row.organisation_or_name}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {row.profile?.full_name ?? "Unknown"} ·{" "}
                    {row.profile?.email ?? row.user_id}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    status={row.is_verified ? "verified" : "pending"}
                  />
                  {!row.is_verified ? (
                    <AdminActionForm
                      entity="donor"
                      id={row.id}
                      value="true"
                      returnTo="/admin/donors"
                      label="Verify donor"
                      variant="primary"
                    />
                  ) : (
                    <AdminActionForm
                      entity="donor"
                      id={row.id}
                      value="false"
                      returnTo="/admin/donors"
                      label="Remove verification"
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
