import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { UpdatePasswordForm } from "@/components/account/UpdatePasswordForm";
import { getSessionUser } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Set a New Password",
  description: "Choose a new password for your Info Hub Zimbabwe account.",
  path: "/account/update-password",
  noIndex: true,
});

export const instant = false;

export default async function UpdatePasswordPage() {
  const user = await getSessionUser();

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Badge variant="primary">Account Security</Badge>
      <h1 className="mt-4 font-display text-3xl font-extrabold text-ink">
        Set a new password
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Choose a strong password of at least 8 characters.
      </p>
      <div className="mt-6">
        {user ? (
          <UpdatePasswordForm />
        ) : (
          <div className="rounded-2xl border border-line bg-surface p-6 text-sm text-ink-muted">
            Open the reset link from your email, or{" "}
            <Link
              href="/forgot-password"
              className="font-semibold text-primary-text underline"
            >
              request a new one
            </Link>
            .
          </div>
        )}
      </div>
    </div>
  );
}
