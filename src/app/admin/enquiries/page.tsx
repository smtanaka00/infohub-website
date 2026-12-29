import {
  getAdminUser,
  hasAnyRole,
  ROLE_ADMIN_CONTENT,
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

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const [user, params] = await Promise.all([getAdminUser(), searchParams]);
  if (!user) return null;
  if (!hasAnyRole(user, ROLE_ADMIN_CONTENT)) {
    return (
      <AdminRestricted message="Only a content administrator can manage enquiries." />
    );
  }

  const data = await getAdminData(user);

  return (
    <>
      <AdminNotice notice={params.notice} />
      <AdminSection
        title="Contact enquiries"
        description="Enquiries are saved even when Resend email delivery is not configured."
      >
        {data.enquiries.length === 0 ? (
          <p className="text-sm text-ink-muted">No enquiries yet.</p>
        ) : (
          <ul className="space-y-3">
            {data.enquiries.map((row) => (
              <li
                key={row.id}
                className="rounded-xl border border-line bg-canvas p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-ink">{row.full_name}</p>
                    <p className="text-xs text-ink-muted">
                      {row.contact} · {row.topic}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={row.status} />
                    {row.status !== "in_progress" && (
                      <AdminActionForm
                        entity="enquiry"
                        id={row.id}
                        status="in_progress"
                        returnTo="/admin/enquiries"
                        label="In progress"
                      />
                    )}
                    {row.status !== "closed" && (
                      <AdminActionForm
                        entity="enquiry"
                        id={row.id}
                        status="closed"
                        returnTo="/admin/enquiries"
                        label="Close"
                        variant="danger"
                      />
                    )}
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm text-ink">
                  {row.message}
                </p>
                <p className="mt-2 font-mono text-[11px] text-ink-muted">
                  {new Date(row.created_at).toLocaleString("en-ZW", {
                    timeZone: "Africa/Harare",
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </AdminSection>
    </>
  );
}
