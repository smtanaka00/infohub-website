import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { ProfileForm } from "@/components/account/ProfileForm";
import { DeleteAccountForm } from "@/components/account/DeleteAccountForm";
import { activeRoleIds, getSessionUser } from "@/lib/auth/session";
import { signOut } from "@/app/actions/auth";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Your Account",
  description:
    "Manage your Info Hub Zimbabwe profile, password, privacy and account deletion.",
  path: "/account",
  noIndex: true,
});

export const instant = false;

export default async function AccountPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-line bg-surface p-6 text-center">
          <h1 className="font-display text-2xl font-bold text-ink">
            Sign in to manage your account
          </h1>
          <Link
            href="/login?next=/account"
            className="mt-4 inline-block min-h-11 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const profile = user.profile ?? {
    id: user.id,
    full_name: user.email.split("@")[0] || "Info Hub member",
    email: user.email,
    city_town: null,
    province: null,
    country: null,
    mobile_number: null,
  };
  const roles = activeRoleIds(user);
  const canDelete = roles.every((role) =>
    ["student", "parent"].includes(role)
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/dashboard"
        className="text-sm font-semibold text-primary-text hover:underline"
      >
        ← Back to dashboard
      </Link>
      <Badge variant="primary" className="mt-4">
        Your Account
      </Badge>
      <h1 className="mt-3 font-display text-3xl font-extrabold text-ink">
        Account & security
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Update your profile, password and privacy choices. Your role access is
        managed by Info Hub administrators.
      </p>

      <section className="mt-8 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-bold text-ink">Profile</h2>
        <p className="mt-1 text-xs text-ink-muted">
          This information appears on your dashboards and, for tutors, in the
          public directory.
        </p>
        <div className="mt-4">
          <ProfileForm profile={profile} />
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-bold text-ink">Security</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link
            href="/account/update-password"
            className="inline-flex min-h-11 items-center rounded-xl border border-line bg-canvas px-4 py-2 text-sm font-semibold text-ink hover:bg-canvas-muted"
          >
            Change password
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center rounded-xl border border-line bg-canvas px-4 py-2 text-sm font-semibold text-ink hover:bg-canvas-muted"
            >
              Sign Out
            </button>
          </form>
        </div>
        <p className="mt-3 text-xs text-ink-muted">
          Active roles: {roles.join(", ") || "none"}.
        </p>
      </section>

      <section className="mt-6 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-bold text-ink">
          Privacy & policies
        </h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <Link href="/privacy" className="font-semibold text-primary-text hover:underline">
            Privacy policy
          </Link>
          <Link href="/terms" className="font-semibold text-primary-text hover:underline">
            Terms of use
          </Link>
          <Link href="/safeguarding" className="font-semibold text-primary-text hover:underline">
            Safeguarding
          </Link>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-danger/30 bg-danger/5 p-6">
        <h2 className="font-display text-xl font-bold text-ink">
          Delete account
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          This permanently removes your account and consented profile data.
          Financial records and tutor bookings must be handled by Info Hub first.
        </p>
        <div className="mt-4">
          {canDelete ? (
            <DeleteAccountForm />
          ) : (
            <p className="rounded-xl border border-line bg-surface p-3 text-xs text-ink-muted">
              Accounts with tutor, champion, host, donor or administrator roles
              cannot be self-deleted. Email{" "}
              <a
                href="mailto:info@infohubzim.org"
                className="font-semibold text-primary-text underline"
              >
                info@infohubzim.org
              </a>{" "}
              and we will delete it safely.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
