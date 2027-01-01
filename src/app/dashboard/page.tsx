import { Suspense } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Database,
  LogOut,
  ShieldCheck,
  UserRound,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import {
  activeRoleIds,
  getSessionUser,
  pendingRoleIds,
  type SessionUser,
} from "@/lib/auth/session";
import { ROLE_DIRECTORY, type AppRole } from "@/lib/auth/roles";
import { ADMIN_ROLES } from "@/lib/auth/admin";
import { getDashboardData, type DashboardData } from "@/lib/data/dashboard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/auth";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Role Workspace & Dashboard",
  description:
    "Unified multi-role dashboard for Info Hub Zimbabwe students, tutors, parents, Opportunity Champions, Host Families, and administrators.",
  path: "/dashboard",
  noIndex: true,
});

const PREVIEW_ROLES: AppRole[] = [
  "student",
  "tutor",
  "parent",
  "champion",
  "host_individual",
  "coordinator",
  "super_admin",
];

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-ZW", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Harare",
  });
}

function roleLinks(activeRoles: AppRole[], pendingRoles: AppRole[]) {
  const links: Array<{ href: string; label: string }> = [];
  const add = (href: string, label: string) => {
    if (!links.some((link) => link.href === href)) {
      links.push({ href, label });
    }
  };

  if (ADMIN_ROLES.some((role) => activeRoles.includes(role))) {
    add("/admin", "Admin Console");
  }
  if (activeRoles.includes("student") || activeRoles.includes("parent")) {
    add("/portal/learning", "Learning Portal");
  }
  if (activeRoles.includes("parent")) {
    add("/portal/parent", "Parent Dashboard");
  }
  if (activeRoles.includes("champion")) {
    add("/portal/champions", "Champions Portal");
  }
  if (
    activeRoles.includes("host_individual") ||
    activeRoles.includes("host_institution") ||
    activeRoles.includes("coordinator")
  ) {
    add("/portal/host-families", "Host Families");
  }
  if (activeRoles.includes("donor")) {
    add("/portal/donors", "Donor Portal");
  }
  if (activeRoles.includes("tutor")) {
    add("/portal/tutor", "Tutor Onboarding");
    add("/tutor", "Tutor Marketplace");
  }

  // Pending self-service roles can still start onboarding immediately; the
  // portal shows the approval state until an admin activates the role.
  if (pendingRoles.includes("tutor")) {
    add("/portal/tutor", "Complete tutor setup");
  }
  if (pendingRoles.includes("champion")) {
    add("/portal/champions", "Complete champion setup");
  }
  if (
    pendingRoles.some((role) =>
      ["host_individual", "host_institution", "coordinator"].includes(role)
    )
  ) {
    add("/portal/host-families", "Complete host setup");
  }

  return links;
}

function RoleCards({ roles }: { roles: AppRole[] }) {
  return (
    <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {roles.map((roleId) => {
        const meta = ROLE_DIRECTORY[roleId];
        if (!meta) return null;
        return (
          <section
            key={roleId}
            className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <Badge variant="neutral">{meta.id}</Badge>
                <ShieldCheck className="h-4 w-4 text-primary-text" />
              </div>
              <h2 className="mt-3 font-display text-xl font-bold text-ink">
                {meta.label}
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">{meta.summary}</p>
              <ul className="mt-4 space-y-2 border-t border-line pt-4">
                {meta.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2 text-xs text-ink"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-text" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}
    </div>
  );
}

function SignedInDashboard({
  user,
  data,
  configured,
}: {
  user: SessionUser;
  data: DashboardData;
  configured: boolean;
}) {
  const active = activeRoleIds(user);
  const pending = pendingRoleIds(user);
  const links = roleLinks(active, pending);

  return (
    <>
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <Badge variant="primary">Signed in as {user.email}</Badge>
          <h1 className="mt-3 font-display text-4xl font-extrabold text-ink">
            {user.profile?.full_name ?? "Your workspace"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">
            {user.profile?.city_town || user.profile?.province
              ? `${[user.profile?.city_town, user.profile?.province]
                  .filter(Boolean)
                  .join(", ")} · `
              : ""}
            One central Info Hub account. Your active roles control which
            workspaces and records you can access.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/account"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <UserRound className="h-4 w-4" />
            Manage account
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-canvas-muted"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </form>
        </div>
      </div>

      {!configured && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-canvas-muted p-5 text-sm">
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-primary-text" />
          <div>
            <p className="font-semibold text-ink">
              Supabase is not configured for this environment
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Add the Supabase environment variables and apply the migrations to
              activate persistence.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Info Hub Rewards",
            value: `${data.rewardsTotal} pts`,
            icon: Award,
          },
          {
            label: "Completed lessons",
            value: String(data.completedCount),
            icon: CheckCircle2,
          },
          {
            label: "Active enrolments",
            value: String(data.activeEnrollmentCount),
            icon: BookOpen,
          },
          {
            label: "Pending roles",
            value: String(pending.length),
            icon: ShieldCheck,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-line bg-surface p-5"
            >
              <Icon className="h-5 w-5 text-primary-text" />
              <p className="mt-3 font-display text-2xl font-extrabold text-ink">
                {stat.value}
              </p>
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                {stat.label}
              </p>
            </div>
          );
        })}
      </div>

      {pending.length > 0 && (
        <div className="mt-6 rounded-2xl border border-accent/50 bg-accent-soft p-5 text-sm text-ink">
          <p className="font-semibold">Pending role approvals</p>
          <p className="mt-1 text-xs">
            {pending
              .map((role) => ROLE_DIRECTORY[role]?.label ?? role)
              .join(", ")}{" "}
            — you can start setup now using the links below; Info Hub activates
            the role after review.
          </p>
        </div>
      )}

      {links.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-3">
          {links.map((link) => (
            <ButtonLink key={link.href} href={link.href} variant="secondary">
              {link.label}
            </ButtonLink>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-primary-text">
            <Calendar className="h-4 w-4" />
            Upcoming lessons
          </div>
          {data.upcoming.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              No upcoming lessons.{" "}
              <Link href="/tutor" className="font-semibold underline">
                Book a tutor
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {data.upcoming.map((booking) => (
                <li
                  key={booking.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-ink">
                      {booking.subject} · {booking.tutorName}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {booking.slotLabel ?? formatDate(booking.scheduledStart)}
                    </p>
                  </div>
                  <Link
                    href={`/classroom/${booking.roomToken}`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white hover:bg-primary-hover"
                  >
                    <Video className="h-3.5 w-3.5" />
                    Enter
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-secondary-text">
            <BookOpen className="h-4 w-4" />
            Recent lessons
          </div>
          {data.recent.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              Your lesson history will appear here.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {data.recent.map((booking) => (
                <li
                  key={booking.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-ink">
                      {booking.subject} · {booking.tutorName}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {booking.slotLabel ?? formatDate(booking.scheduledStart)}
                    </p>
                  </div>
                  <Badge variant="neutral">{booking.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {active.length > 0 ? (
        <RoleCards roles={active} />
      ) : (
        <div className="mt-8 rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-bold text-ink">
            No active roles yet
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Your account is created. An Info Hub administrator will activate
            your requested role. You can still browse public opportunities,
            universities and resources.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <ButtonLink href="/opportunities" variant="primary">
              Browse Opportunities
            </ButtonLink>
            <ButtonLink href="/contact" variant="neutral">
              Contact Info Hub
            </ButtonLink>
          </div>
        </div>
      )}
    </>
  );
}

async function DashboardContent() {
  const [user, supabase] = await Promise.all([
    getSessionUser(),
    createSupabaseServerClient(),
  ]);
  const configured = Boolean(supabase);

  if (!user) {
    return (
      <>
        <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
          <div>
            <Badge variant="primary">RBAC Workspace Preview</Badge>
            <h1 className="mt-3 font-display text-4xl font-extrabold text-ink">
              Unified Role Dashboard
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-ink-muted">
              One central Info Hub account supports multiple roles with strict
              PostgreSQL Row-Level Security (RLS) separating minor records, paid
              LMS access, host addresses, and confidential referrals.
            </p>
          </div>
          <div className="flex gap-2.5">
            <Link
              href="/login"
              className="min-h-11 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-canvas-muted"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="min-h-11 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Register
            </Link>
          </div>
        </div>

        {!configured && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-canvas-muted p-5 text-sm">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-primary-text" />
            <div>
              <p className="font-semibold text-ink">
                Connect Supabase Free Tier to activate live auth & persistence
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Apply the migrations in{" "}
                <code className="font-mono text-ink">
                  supabase/migrations/
                </code>{" "}
                and add keys from{" "}
                <code className="font-mono text-ink">.env.example</code> to{" "}
                <code className="font-mono text-ink">.env.local</code>.
              </p>
            </div>
          </div>
        )}

        <RoleCards roles={PREVIEW_ROLES} />
      </>
    );
  }

  const data = await getDashboardData(user);
  return <SignedInDashboard user={user} data={data} configured={configured} />;
}

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-ink-muted">Loading dashboard…</div>
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
