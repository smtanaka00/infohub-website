import type { ReactNode } from "react";
import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  getAdminUser,
  hasAnyRole,
  ROLE_ADMIN_CONTENT,
  ROLE_ADMIN_FINANCE,
  ROLE_ADMIN_PROGRAMME,
  ROLE_ADMIN_TUTOR,
  ROLE_SUPER_ADMIN,
} from "@/lib/auth/admin";
import { activeRoleIds } from "@/lib/auth/session";
import { signOut } from "@/app/actions/auth";
import { AdminNav, type AdminNavLink } from "@/components/admin/AdminNav";
import { AdminRestricted } from "@/components/admin/AdminChrome";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Admin Console",
  description:
    "Info Hub Zimbabwe operations console for roles, tutors, champions, hosts, donors, referrals, enquiries, LMS enrolments and payments.",
  path: "/admin",
  noIndex: true,
});

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getAdminUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <AdminRestricted message="Sign in with an active Info Hub administrator account to use the operations console." />
      </div>
    );
  }

  const links: AdminNavLink[] = [{ href: "/admin", label: "Overview" }];
  if (hasAnyRole(user, ROLE_SUPER_ADMIN)) {
    links.push({ href: "/admin/roles", label: "Roles" });
  }
  if (hasAnyRole(user, ROLE_ADMIN_TUTOR)) {
    links.push({ href: "/admin/tutors", label: "Tutors" });
  }
  if (hasAnyRole(user, ROLE_ADMIN_PROGRAMME)) {
    links.push(
      { href: "/admin/champions", label: "Champions" },
      { href: "/admin/hosts", label: "Hosts" },
      { href: "/admin/referrals", label: "Referrals" },
      { href: "/admin/parent-links", label: "Parent links" },
      { href: "/admin/lms", label: "LMS" }
    );
  }
  if (hasAnyRole(user, ROLE_ADMIN_FINANCE)) {
    links.push(
      { href: "/admin/donors", label: "Donors" },
      { href: "/admin/payments", label: "Payments" }
    );
  }
  if (hasAnyRole(user, ROLE_ADMIN_CONTENT)) {
    links.push({ href: "/admin/enquiries", label: "Enquiries" });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
        <div>
          <Badge variant="primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Console
          </Badge>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Operations
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Signed in as {user.email} ·{" "}
            {activeRoleIds(user).join(", ") || "no active roles"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-canvas-muted"
          >
            Dashboard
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

      <div className="mt-5">
        <AdminNav links={links} />
      </div>

      <div className="mt-6 space-y-6">{children}</div>
    </div>
  );
}
