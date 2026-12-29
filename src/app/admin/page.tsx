import Link from "next/link";
import {
  getAdminUser,
  hasAnyRole,
  ROLE_ADMIN_CONTENT,
  ROLE_ADMIN_FINANCE,
  ROLE_ADMIN_PROGRAMME,
  ROLE_ADMIN_TUTOR,
} from "@/lib/auth/admin";
import { getAdminData } from "@/lib/data/admin";
import {
  AdminNotice,
  AdminSection,
  AdminStat,
  StatusBadge,
} from "@/components/admin/AdminChrome";

export const instant = false;

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const [user, params] = await Promise.all([getAdminUser(), searchParams]);
  if (!user) return null;

  const data = await getAdminData(user);
  const canTutor = hasAnyRole(user, ROLE_ADMIN_TUTOR);
  const canProgramme = hasAnyRole(user, ROLE_ADMIN_PROGRAMME);
  const canFinance = hasAnyRole(user, ROLE_ADMIN_FINANCE);
  const canContent = hasAnyRole(user, ROLE_ADMIN_CONTENT);

  const pendingRoles = data.roles.filter((row) => row.status === "pending");
  const pendingTutors = data.tutors.filter(
    (row) => row.verification_status === "pending"
  );
  const pendingChampions = data.champions.filter(
    (row) => row.status === "pending"
  );
  const pendingHosts = data.hosts.filter(
    (row) => row.verification_status === "pending"
  );
  const pendingReferrals = data.referrals.filter((row) =>
    ["submitted", "under_review"].includes(row.verification_status)
  );
  const newEnquiries = data.enquiries.filter((row) => row.status === "new");
  const pendingParentLinks = data.parentLinks.filter(
    (row) => row.status === "pending"
  );
  const activeEnrolments = data.enrolments.filter(
    (row) => row.status === "active"
  );
  const pendingDonors = data.donors.filter((row) => !row.is_verified);

  return (
    <>
      <AdminNotice notice={params.notice} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStat
          label="Pending roles"
          value={pendingRoles.length}
          href="/admin/roles"
        />
        {canTutor && (
          <AdminStat
            label="Tutors awaiting review"
            value={pendingTutors.length}
            href="/admin/tutors"
          />
        )}
        {canProgramme && (
          <>
            <AdminStat
              label="Champions awaiting review"
              value={pendingChampions.length}
              href="/admin/champions"
            />
            <AdminStat
              label="Hosts awaiting review"
              value={pendingHosts.length}
              href="/admin/hosts"
            />
            <AdminStat
              label="Referrals to review"
              value={pendingReferrals.length}
              href="/admin/referrals"
            />
            <AdminStat
              label="Parent link requests"
              value={pendingParentLinks.length}
              href="/admin/parent-links"
            />
            <AdminStat
              label="Active enrolments"
              value={activeEnrolments.length}
              href="/admin/lms"
            />
          </>
        )}
        {canFinance && (
          <>
            <AdminStat
              label="Donors awaiting verification"
              value={pendingDonors.length}
              href="/admin/donors"
            />
            <AdminStat
              label="Payment transactions"
              value={data.payments.length}
              href="/admin/payments"
            />
          </>
        )}
        {canContent && (
          <AdminStat
            label="New enquiries"
            value={newEnquiries.length}
            href="/admin/enquiries"
          />
        )}
      </div>

      <AdminSection
        title="Needs attention"
        description="The queues most likely to block a learner, tutor or partner."
      >
        {pendingRoles.length === 0 &&
        pendingTutors.length === 0 &&
        pendingChampions.length === 0 &&
        pendingHosts.length === 0 &&
        pendingReferrals.length === 0 &&
        newEnquiries.length === 0 &&
        pendingParentLinks.length === 0 &&
        pendingDonors.length === 0 ? (
          <p className="text-sm text-ink-muted">
            Nothing is waiting for review right now.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {pendingRoles.slice(0, 5).map((row) => (
              <li
                key={`role-${row.id}`}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <span>
                  <strong className="text-ink">
                    {row.profile?.full_name ?? row.user_id.slice(0, 8)}
                  </strong>{" "}
                  requested <span className="font-mono">{row.role}</span>
                </span>
                <Link
                  href="/admin/roles"
                  className="text-xs font-semibold text-primary-text hover:underline"
                >
                  Review role
                </Link>
              </li>
            ))}
            {canTutor &&
              pendingTutors.slice(0, 5).map((row) => (
                <li
                  key={`tutor-${row.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <span>
                    Tutor{" "}
                    <strong className="text-ink">
                      {row.profile?.full_name ?? row.user_id.slice(0, 8)}
                    </strong>{" "}
                    awaits verification
                  </span>
                  <Link
                    href="/admin/tutors"
                    className="text-xs font-semibold text-primary-text hover:underline"
                  >
                    Review tutor
                  </Link>
                </li>
              ))}
            {canProgramme &&
              pendingReferrals.slice(0, 5).map((row) => (
                <li
                  key={`referral-${row.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <span>
                    Referral{" "}
                    <strong className="font-mono text-ink">
                      {row.student_reference_code}
                    </strong>{" "}
                    · {row.assistance_category}
                  </span>
                  <Link
                    href="/admin/referrals"
                    className="text-xs font-semibold text-primary-text hover:underline"
                  >
                    Review referral
                  </Link>
                </li>
              ))}
            {canContent &&
              newEnquiries.slice(0, 5).map((row) => (
                <li
                  key={`enquiry-${row.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <span>
                    Enquiry from <strong className="text-ink">{row.full_name}</strong>{" "}
                    · {row.topic}
                  </span>
                  <Link
                    href="/admin/enquiries"
                    className="text-xs font-semibold text-primary-text hover:underline"
                  >
                    Open inbox
                  </Link>
                </li>
              ))}
          </ul>
        )}
      </AdminSection>

      <AdminSection
        title="Role coverage"
        description="Active administrator roles on this account."
      >
        <div className="flex flex-wrap gap-2">
          {data.roles
            .filter(
              (row) =>
                row.user_id === user.id && row.status === "active"
            )
            .map((row) => (
              <StatusBadge key={row.id} status={row.role} />
            ))}
        </div>
      </AdminSection>
    </>
  );
}
